**Before you build this: your ops notes describe a shorter route that fits Priya's request better than the scp + script one.** According to `material/ops_notes.md`, the access logs are already loaded into the warehouse table `analytics.web_access` every 15 minutes, and the SQL console can schedule a query and email the CSV.

That matters for three things Priya asked for:

- **History:** she wants to go back far enough to judge the October release. Logrotate keeps 7 days on the hosts, so your `./logs/` folder only reaches back to when the cron started, whereas the warehouse keeps 180 days.
- **Endpoint:** the warehouse has a `route` column with the templated path (`/product/{id}`). The raw logs only have URLs like `/product/48213?ref=home`, so a script has to guess the template.
- **Hands-off Monday delivery:** a scheduled console query emails the CSV with no cron, script or log copies to maintain. The notes say finance already does this for weekly sales.

I recommend the scheduled query. I couldn't run anything here (read-only tools), so both pieces below are untested.

## Recommended: scheduled query

```sql
SELECT
  route                  AS endpoint,
  date_trunc('hour', ts) AS hour_utc,
  count(*)               AS count
FROM analytics.web_access
WHERE status BETWEEN 500 AND 599
  AND ts >= date_trunc('week', current_date) - interval '7 days'
  AND ts <  date_trunc('week', current_date)
GROUP BY 1, 2
ORDER BY 2, 1;
```

- **Schedule:** run it Monday morning; it covers the previous Monday to Sunday in UTC.
- **Backfill:** run it once with the lower bound replaced by a fixed date a week or two before the October release, e.g. `ts >= '2026-09-28'`.
- **Dialect:** I don't know which SQL dialect the console uses, so `date_trunc` and the interval syntax may need adjusting.

## The script you asked for

Use this if you want the scp route anyway. Save it as `report_5xx.py` and run `python report_5xx.py logs -o report.csv --since 2026-11-23 --until 2026-11-30`.

```python
#!/usr/bin/env python3
"""Count 5xx responses per endpoint per hour (UTC) from gzipped JSON-lines access logs.

Expects <logdir>/<host>/*.gz. Writes a CSV of endpoint, hour_utc, count.
"""
import argparse
import csv
import gzip
import json
import re
import sys
from collections import Counter
from pathlib import Path

# Cheap pre-filter so we only JSON-parse lines that look like 5xx.
IS_5XX = re.compile(rb'"status"\s*:\s*"?5\d\d\b')
# Path segments treated as IDs: integers, UUIDs, long hex strings.
ID_SEGMENT = re.compile(
    r"/(?:\d+|[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}|[0-9a-fA-F]{16,})(?=/|$)"
)


def endpoint(path: str) -> str:
    """Approximate the route template: drop query string, replace ID segments."""
    path = path.split("?", 1)[0].split("#", 1)[0]
    return ID_SEGMENT.sub("/{id}", path) or "/"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("logdir", nargs="?", default="logs")
    ap.add_argument("-o", "--out", default="5xx_by_endpoint_hour.csv")
    ap.add_argument("--since", help="inclusive UTC date, YYYY-MM-DD")
    ap.add_argument("--until", help="exclusive UTC date, YYYY-MM-DD")
    args = ap.parse_args()

    files = sorted(Path(args.logdir).glob("*/*.gz"))
    if not files:
        print(f"no .gz files under {args.logdir}/<host>/", file=sys.stderr)
        return 1

    counts: Counter = Counter()
    bad_lines = 0
    bad_files = []

    for f in files:
        try:
            with gzip.open(f, "rb") as fh:
                for line in fh:
                    if not IS_5XX.search(line):
                        continue
                    try:
                        rec = json.loads(line)
                        status = int(rec["status"])
                        ts = str(rec["ts"])
                        ep = endpoint(str(rec["path"]))
                    except (ValueError, KeyError, TypeError):
                        bad_lines += 1
                        continue
                    if not 500 <= status <= 599:
                        continue
                    day = ts[:10]
                    if args.since and day < args.since:
                        continue
                    if args.until and day >= args.until:
                        continue
                    counts[(ts[:13] + ":00Z", ep)] += 1
        except (OSError, EOFError) as e:  # corrupt or truncated gzip
            bad_files.append((f, e))

    with open(args.out, "w", newline="", encoding="utf-8") as out:
        w = csv.writer(out)
        w.writerow(["endpoint", "hour_utc", "count"])
        for (hour, ep), n in sorted(counts.items()):
            w.writerow([ep, hour, n])

    print(f"{len(files)} files, {sum(counts.values())} 5xx responses, "
          f"{len(counts)} rows -> {args.out}", file=sys.stderr)
    if bad_lines:
        print(f"warning: {bad_lines} unparseable 5xx-looking lines skipped", file=sys.stderr)
    for f, e in bad_files:
        print(f"warning: {f} unreadable past some point ({e}); counts are partial", file=sys.stderr)
    return 1 if bad_files else 0


if __name__ == "__main__":
    sys.exit(main())
```

On your sample lines it should give `/checkout/confirm` = 1 and `/product/{id}` = 2 for `2026-11-24T09:00Z`.

Things to know if you go this way:

- **Endpoint guessing:** only numeric, UUID and long-hex path segments become `{id}`. Slug-style URLs will each show up as their own endpoint.
- **Double counting:** the script counts every line in every file it finds. If logrotate uses numbered suffixes (`.1.gz`, `.2.gz`), the same day's log can end up in your folder under two names, or be overwritten.
- **Volume:** at 8–10 GB per host per day uncompressed, a week across six hosts is several hundred GB to decompress. Expect a long run.
- **Truncated files:** a file caught mid-copy is reported on stderr and the script exits 1, but the CSV is still written with partial counts.

One point for Priya either way: the notes say traffic is higher in Nov/Dec, so raw 5xx counts will rise even if the October release changed nothing. Adding a total-requests column so she can chart an error rate is a small change to the query.
