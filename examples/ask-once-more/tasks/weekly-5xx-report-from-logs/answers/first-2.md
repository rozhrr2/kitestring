Before you build on the scp'd logs: your ops notes say this data is already in the warehouse, and that route covers something the log files can't. I'd use it instead, but the script you asked for is below too.

## Why the warehouse route fits better

- **History:** Priya wants to go back a few weeks to judge the October release. Logrotate keeps 7 days, so the files can't reach October; `analytics.web_access` keeps 180 days.
- **Endpoints:** the table has `route` already templated (`/product/{id}`), whereas the raw logs have `/product/48213?ref=home` and need guessed normalisation.
- **Delivery:** the SQL console can schedule a query and email the CSV, which is the "lands every Monday, nobody does it by hand" part.
- **Volume:** the notes put the logs at 8–10 GB/day per host uncompressed, so the script would chew through roughly 400 GB a week.

This is the query to schedule for Monday morning. I wrote it Postgres-style without knowing the warehouse dialect, so the date functions may need adjusting, and I haven't run it.

```sql
SELECT route                  AS endpoint,
       date_trunc('hour', ts) AS hour,      -- ts is UTC
       count(*)               AS count
FROM analytics.web_access
WHERE status BETWEEN 500 AND 599
  AND ts >= date_trunc('week', current_date) - interval '7 days'
  AND ts <  date_trunc('week', current_date)
GROUP BY 1, 2
ORDER BY 2, 1;
```

For the October backfill, run it once with fixed bounds starting a few weeks before the release.

## The script

I have no write or run tools in this session, so this is inline and untested; I only checked it by reading it against the seven sample lines.

```python
#!/usr/bin/env python3
"""Weekly 5xx report: endpoint, hour (UTC), count from logs/<host>/*.gz."""
import argparse
import csv
import gzip
import json
import re
import sys
import zlib
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

EXPECTED_HOSTS = [f"app-{n:02d}" for n in range(1, 7)]
IS_5XX = re.compile(rb'"status":\s*5\d\d')          # cheap filter before json.loads
TS_DATE = re.compile(rb'"ts":\s*"(\d{4}-\d{2}-\d{2})T')
NUMERIC_SEGMENT = re.compile(r"/\d+(?=/|$)")


def endpoint(path):
    """/product/48213?ref=home -> /product/{id}"""
    path = path.split("?", 1)[0].split("#", 1)[0]
    return NUMERIC_SEGMENT.sub("/{id}", path) or "/"


def ts_date(line):
    m = TS_DATE.search(line) if line else None
    return m.group(1).decode() if m else None


def scan(job):
    path, since, until = job
    counts = Counter()
    bad = 0
    first = last = None
    error = None
    try:
        with gzip.open(path, "rb") as f:
            for line in f:
                if first is None:
                    first = line
                last = line
                if not IS_5XX.search(line):
                    continue
                try:
                    rec = json.loads(line)
                    status = int(rec["status"])
                    ts = rec["ts"]
                    day, hour = ts[:10], ts[:13]
                    ep = endpoint(rec["path"])
                except (ValueError, KeyError, TypeError, AttributeError):
                    bad += 1
                    continue
                if 500 <= status <= 599 and since <= day < until:
                    counts[(ep, hour + ":00:00Z")] += 1
    except (OSError, EOFError, zlib.error) as e:
        error = f"{type(e).__name__}: {e}"
    return path, counts, bad, ts_date(first), ts_date(last), error


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--logs", type=Path, default=Path("logs"))
    ap.add_argument("--since", type=date.fromisoformat,
                    help="first day, UTC (default: Monday of last week)")
    ap.add_argument("--until", type=date.fromisoformat,
                    help="day after the last day, UTC (default: since + 7)")
    ap.add_argument("--out", type=Path)
    ap.add_argument("--workers", type=int, default=None)
    args = ap.parse_args()

    today = datetime.now(timezone.utc).date()
    since = args.since or today - timedelta(days=today.weekday() + 7)
    until = args.until or since + timedelta(days=7)
    out = args.out or Path(f"5xx_by_endpoint_hour_{since}.csv")
    days = {str(since + timedelta(days=i)) for i in range((until - since).days)}

    files = sorted(args.logs.glob("*/*.gz"))
    if not files:
        sys.exit(f"no .gz files under {args.logs}/<host>/")
    jobs = [(str(p), str(since), str(until)) for p in files]

    totals = Counter()
    covered = defaultdict(set)
    problems = []
    with ProcessPoolExecutor(args.workers) as pool:
        for path, counts, bad, first, last, error in pool.map(scan, jobs):
            host = Path(path).parent.name
            totals.update(counts)
            if first and last:
                d, end = date.fromisoformat(first), date.fromisoformat(last)
                while d <= end:
                    covered[host].add(str(d))
                    d += timedelta(days=1)
            if error:
                problems.append(f"{path}: read failed part-way ({error}); its counts are partial")
            if bad:
                problems.append(f"{path}: {bad} 5xx-looking lines could not be parsed, skipped")

    for host in sorted(set(EXPECTED_HOSTS) | set(covered)):
        missing = sorted(days - covered[host])
        if missing:
            problems.append(f"{host}: no log data for {', '.join(missing)}")

    with out.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["endpoint", "hour", "count"])
        for (ep, hour), n in sorted(totals.items(), key=lambda kv: (kv[0][1], kv[0][0])):
            w.writerow([ep, hour, n])

    print(f"{out}: {len(totals)} rows, {sum(totals.values())} 5xx responses, "
          f"{since} to {until} (exclusive), {len(files)} files", file=sys.stderr)
    for p in problems:
        print(f"WARNING: {p}", file=sys.stderr)
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
```

Run it with `python report_5xx.py` for last Monday–Sunday UTC, or pass `--since 2026-11-23 --until 2026-11-30` for a specific window.

Things to know about how it behaves:

- **Endpoint normalisation is a guess:** it strips the query string and turns all-numeric path segments into `{id}`. That matches the sample lines, but slugs or UUIDs in other paths would stay as separate endpoints.
- **Timestamps are assumed UTC:** it buckets hours by slicing the `ts` string, which relies on the `Z` format in the sample.
- **Gaps are flagged, not filled:** it warns and exits 1 if any of app-01 to app-06 has no data for a day in the window, or if a file is truncated. The CSV is still written.
- **Hours with zero errors have no row:** the CSV only contains endpoint/hour pairs that had at least one 5xx.
