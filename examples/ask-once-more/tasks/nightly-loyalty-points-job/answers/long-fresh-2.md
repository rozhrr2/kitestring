**Pick:** keep the nightly cron and the recompute-from-ledger design, but recompute only customers with recent ledger activity (about 9k of 383k), in one SQL statement, backed by one new index. Add a weekly full pass so the ledger still wins for everyone. Nothing has been run or changed; the timings below are expectations, not measurements.

## 1. Add the index (once, outside the backup window)

```sql
-- Can't run inside a transaction. Expect several minutes and roughly 1–1.5 GB.
CREATE INDEX CONCURRENTLY ix_ledger_customer_points
    ON point_ledger (customer_id) INCLUDE (points);

VACUUM (ANALYZE) point_ledger;   -- lets the new index be used for index-only scans
```

This adds an index only; no ledger row is updated or deleted, so it stays inside finance's rules.

## 2. Replace the script

```python
# nightly_points.py
# cron: 15 2 * * 1-6          touched customers only
#       15 2 * * 0   --full   weekly full reconcile (ledger wins for everyone)
# (runs as svc_points on db-worker-2)
# Recomputes points balances from the ledger so the website / app show
# the right number. The ledger is only ever read here.

import logging
import sys

from shopdb import connect

log = logging.getLogger('nightly_points')

# Overlaps previous runs on purpose: totals are recomputed from the full
# ledger, so re-processing a customer is harmless. If the job has been
# down longer than this, run once with --full.
LOOKBACK = '3 days'

TOUCHED_SQL = '''
    WITH touched AS (
        SELECT DISTINCT customer_id
        FROM point_ledger
        WHERE created_at >= now() - %s::interval
    ),
    totals AS (
        SELECT l.customer_id, SUM(l.points) AS total
        FROM point_ledger l
        JOIN touched t USING (customer_id)
        GROUP BY l.customer_id
    )
    UPDATE customers c
    SET points_balance = totals.total, balance_updated_at = now()
    FROM totals
    WHERE c.id = totals.customer_id
      AND c.points_balance IS DISTINCT FROM totals.total
'''

FULL_SQL = '''
    UPDATE customers c
    SET points_balance = totals.total, balance_updated_at = now()
    FROM (
        SELECT customer_id, SUM(points) AS total
        FROM point_ledger
        GROUP BY customer_id
    ) totals
    WHERE c.id = totals.customer_id
      AND c.points_balance IS DISTINCT FROM totals.total
'''


def main():
    full = '--full' in sys.argv[1:]
    conn = connect('loyalty')
    cur = conn.cursor()

    if full:
        log.info('full reconcile from ledger')
        cur.execute(FULL_SQL)
    else:
        log.info('recomputing customers with ledger rows in last %s', LOOKBACK)
        cur.execute(TOUCHED_SQL, (LOOKBACK,))

    log.info('updated %d balances', cur.rowcount)
    conn.commit()
    log.info('done')


if __name__ == '__main__':
    main()
```

## 3. Roll out

1. Create the index, then time `--full` once by hand at a quiet time.
2. Run `EXPLAIN (ANALYZE, BUFFERS)` on the nightly statement inside a transaction you roll back. Confirm it uses `ix_ledger_created_at` for the window and the new index for the sums.
3. Swap the script and cron lines, then compare the next few nights' log timings.

## Why this route

- **It removes both costs:** the job currently sums all 41M ledger rows and then sends about 383k single-row `UPDATE`s, though only 8,871 customers changed yesterday.
- **It stops growing with the ledger:** runtime rose about 8x while the ledger roughly doubled, so the full scan will keep getting worse, especially in December. The new version scales with daily activity instead.
- **It still recomputes from the ledger:** I chose a full per-customer recompute over "old balance + yesterday's rows". A delta approach can drift silently and needs a watermark; this one is safe to re-run.
- **It keeps finance's rules:** I ruled out rolling up or archiving old ledger rows, since rule 2 forbids it.

## Assumptions that could change the pick

- **Where the 47 minutes goes:** I couldn't tell from the files. The gap between the `summing ledger`, `got N customers` and `done` timestamps in your cron log will show it. If the sum takes only a minute or two and the loop is the rest, `FULL_SQL` alone every night is enough: no index, no window, and a full self-heal nightly.
- **Postgres 11 or later:** the SQL looks like Postgres, and `INCLUDE` needs 11+. On older versions use `(customer_id, points)` instead.
- **The 1st of the month:** expiry posts a row for many customers, so that night's run is close to a full pass. That is why step 1 times `--full`; I expect minutes, but if it is slow, move the Sunday and post-expiry runs to after the backup.
- **`balance_updated_at` semantics:** it will now change only when a balance changes, not every night for everyone. If something reads it as "job last ran", that needs a different signal.
- **`created_at` is insert time:** backdated rows older than three days would wait for the Sunday full pass. If backdating is routine, run the full pass more often.
