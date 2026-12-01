**Pick:** keep the nightly recompute-from-ledger job, but recompute only customers with recent ledger activity (about 8.9k a night instead of all 383k), do it in one SQL statement, and add an index on `point_ledger(customer_id)` to support that. Nothing has been changed or run, so the runtimes below are estimates.

## 1. Index (one-off, run during the day)

```sql
CREATE INDEX CONCURRENTLY ix_ledger_customer_points
    ON point_ledger (customer_id, points);
```

It can't run inside a transaction block. If it fails partway, it leaves an invalid index that you drop and retry.

## 2. Replacement `nightly_points.py`

```python
# nightly_points.py
# cron: 15 2 * * *   (runs as svc_points on db-worker-2)
# Recomputes points balances from the ledger so the website / app show
# the right number.
#   default : customers with ledger activity in the last LOOKBACK_DAYS
#   --full  : every customer (first run, weekly reconcile, or after the
#             job has been down longer than LOOKBACK_DAYS)

import argparse
import logging

from shopdb import connect

log = logging.getLogger('nightly_points')

LOOKBACK_DAYS = 3   # overlap on purpose: covers a missed night and rows
                    # committed while the previous run was in flight

RECOMPUTE = '''
    UPDATE customers c
    SET points_balance = t.total,
        balance_updated_at = now()
    FROM (
        SELECT customer_id, SUM(points) AS total
        FROM point_ledger
        {where}
        GROUP BY customer_id
    ) t
    WHERE c.id = t.customer_id
      AND c.points_balance IS DISTINCT FROM t.total
'''

RECENT = '''
        WHERE customer_id IN (
            SELECT customer_id
            FROM point_ledger
            WHERE created_at >= now() - %s * interval '1 day'
        )
'''


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--full', action='store_true')
    args = ap.parse_args()

    conn = connect('loyalty')
    cur = conn.cursor()

    if args.full:
        log.info('full recompute')
        cur.execute(RECOMPUTE.format(where=''))
    else:
        log.info('recompute for customers active in last %d days', LOOKBACK_DAYS)
        cur.execute(RECOMPUTE.format(where=RECENT), (LOOKBACK_DAYS,))

    log.info('updated %d customers', cur.rowcount)
    conn.commit()
    log.info('done')


if __name__ == '__main__':
    main()
```

## 3. Cron

```
15 2 * * 1-6   nightly_points.py
15 2 * * 0     nightly_points.py --full
```

## 4. Rollout order

1. Build the index.
2. Run `--full` once by hand and time it. This is your baseline and tells you whether the Sunday run fits before 03:00; if it doesn't, move only that weekly run to after the backup.
3. Swap in the script and cron lines.
4. Watch the first night after month-end expiry. Expiry touches far more customers, so that will be the slowest incremental night.

I expect a normal night to take seconds to a couple of minutes, and the full run a few minutes.

## Why this route

- **It fixes both possible bottlenecks.** The job does two things that grow: a full scan of 41M ledger rows, and 383k single-row UPDATE round trips. I can't tell from the stats which one dominates, and this approach shrinks both.
- **It stays flat as the ledger grows.** Cost follows daily activity, not total ledger size, so adding 60k+ rows a day stops mattering.
- **It keeps finance's rules.** No ledger row is written, changed or deleted, and balances are still summed from the ledger rather than adjusted by a delta, so the copy can't drift from the truth.
- **It rules out the other shortcuts.** Archiving or rolling up old ledger rows would break rule 2, and a running `balance += delta` would undermine rule 4.
- **Side benefit:** the current job holds locks on every customer row for the full 47 minutes; this holds a few thousand for seconds.

## Assumptions that could change the pick

- **Where the time goes.** The cron log's timestamps for `summing ledger`, `got N customers` and `done` show the split. If the sum takes a minute or two and the loop takes the rest, the minimal fix is the `--full` statement alone, every night, with no index and no lookback. I'd still choose the incremental version because the full scan keeps growing.
- **`created_at` is the real insert time.** If anything backdates rows by more than 3 days (imports, manual adjustments, the expiry job), the nightly run misses those customers until Sunday's full run. If that happens, widen the lookback or run `--full` nightly.
- **Nothing uses `balance_updated_at` as a "job ran" heartbeat.** It now changes only when a balance changes, not every night for everyone. If the site or monitoring relies on it being fresh, that needs handling first.
- **The database is Postgres.** The types and SQL in your files look like it, and both the index statement and the `UPDATE ... FROM` depend on it.
