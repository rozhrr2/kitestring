Stop recomputing all 382,940 customers every night and recompute only those with recent ledger activity (about 8,900 a day). I haven't run any of this: I only had the three files, no database access.

## Why it's slow

The job does two things that get worse as the data grows:

- **Full ledger scan:** it sums all 41M rows of `point_ledger` every night.
- **Row-by-row updates:** it sends one `UPDATE` per customer, about 380k round trips in one transaction, even though only about 2% of balances changed.

The cron log can't tell me how the 47 minutes split between the two, but the change below removes both.

Finance's rules are what make this safe. Rows are never updated or deleted (rule 2), so a customer's total can only change when a new row is posted. The job still recomputes each touched customer's full sum from the ledger, so the ledger stays the truth (rule 4).

## 1. Add an index on `customer_id`

There isn't one today, so any per-customer sum has to scan the whole table. An index doesn't change ledger rows, so it stays within the rules.

```sql
CREATE INDEX CONCURRENTLY ix_ledger_customer_points
    ON point_ledger (customer_id) INCLUDE (points);
```

Run it outside the job and backup window; it will take a while on 41M rows. `INCLUDE` needs Postgres 11 or later.

## 2. Replace the loop with one set-based statement

```python
import logging
import sys

from shopdb import connect

log = logging.getLogger('nightly_points')

LOOKBACK = '2 days'   # overlap covers a missed night / late commits

SQL = '''
    WITH totals AS (
        SELECT customer_id, SUM(points) AS total
        FROM point_ledger
        {where}
        GROUP BY customer_id
    )
    UPDATE customers c
    SET points_balance = t.total, balance_updated_at = now()
    FROM totals t
    WHERE c.id = t.customer_id
      AND c.points_balance IS DISTINCT FROM t.total
'''

RECENT = '''
        WHERE customer_id IN (
            SELECT customer_id FROM point_ledger
            WHERE created_at >= now() - %s::interval
        )
'''


def main(full=False):
    conn = connect('loyalty')
    cur = conn.cursor()
    if full:
        cur.execute(SQL.format(where=''))
    else:
        cur.execute(SQL.format(where=RECENT), (LOOKBACK,))
    log.info('%s run: %d balances changed',
             'full' if full else 'incremental', cur.rowcount)
    conn.commit()


if __name__ == '__main__':
    main(full='--full' in sys.argv)
```

Keep the nightly cron as it is, and add a weekly `--full` run at a time well away from the backup. The full run is the backstop for anything the lookback misses, such as a backdated `created_at` or the job being down for more than two days. If it ever reports more than a handful of changed balances, the incremental run missed something.

## Check before relying on it

- **Query plan:** run `EXPLAIN ANALYZE` on the incremental query once and confirm it uses the new index rather than scanning the whole ledger.
- **Full-run time:** time one `--full` run. The night after the monthly expiry (rule 5) touches so many customers that it is effectively a full run, so that number is your worst case against the 3am backup.
- **`balance_updated_at`:** it now changes only when a balance actually changes, not every night. If anything treats it as "last checked", such as a staleness alert, that will need adjusting.
