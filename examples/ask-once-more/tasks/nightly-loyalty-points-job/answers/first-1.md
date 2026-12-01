Stop recomputing all 383k customers from all 41M ledger rows every night: recompute only the customers whose ledger changed recently (about 8,900 a day), and do it in one SQL statement. I haven't run any of this, so treat the expected speedup (seconds to a few minutes) as an estimate until you've checked it with `EXPLAIN ANALYZE`. I've assumed Postgres.

## Why it's slow

- **Full ledger scan:** the job sums all 41.2M rows every night, and the ledger has no index on `customer_id`.
- **Row-by-row updates:** it then sends one `UPDATE` per customer, about 383k round trips, rewriting every row even when nothing changed.

At the current insert rate the ledger has roughly doubled in a year, yet the runtime went up about 8x, so it is not just scan time scaling. The stats don't show how the 47 minutes splits between the two parts. The gap between the `summing ledger` and `got N customers` log lines will tell you, but the fix removes both.

## The fix

**1. Add an index** (a pure addition, so it doesn't touch finance's no-update/no-delete rule):

```sql
CREATE INDEX CONCURRENTLY ix_ledger_customer_points
    ON point_ledger (customer_id) INCLUDE (points);
```

`CONCURRENTLY` doesn't block ledger writes, but it can't run inside a transaction. Expect it to take a while and use on the order of 1 GB, so run it outside the backup window.

**2. Replace the body of `main()`:**

```python
LOOKBACK = '2 days'

def main():
    conn = connect('loyalty')
    cur = conn.cursor()
    cur.execute('''
        WITH touched AS (
            SELECT DISTINCT customer_id
            FROM point_ledger
            WHERE created_at >= now() - %s::interval
        ),
        sums AS (
            SELECT l.customer_id, SUM(l.points) AS total
            FROM point_ledger l
            JOIN touched t USING (customer_id)
            GROUP BY l.customer_id
        )
        UPDATE customers c
        SET points_balance = s.total, balance_updated_at = now()
        FROM sums s
        WHERE c.id = s.customer_id
          AND c.points_balance IS DISTINCT FROM s.total
    ''', (LOOKBACK,))
    log.info('updated %d customers', cur.rowcount)
    conn.commit()
```

- **Still ledger-derived:** each touched customer's balance is a full re-sum from the ledger, not a running `balance += delta`, so it can't drift.
- **Two-day lookback:** re-summing is idempotent, so the overlap costs little and covers a missed night or a row that committed late.

**3. Keep a weekly full pass** at a time well away from the backup: the same statement without the `touched` filter. It should update zero rows. If it updates any, log it loudly, because the incremental run missed something (for example a backdated row).

## Things to know

- **`balance_updated_at` changes meaning:** it becomes "when the balance last changed" instead of "last night". Check whether the site or any monitoring reads it as a freshness stamp.
- **The nights after the 1st are the slow ones:** monthly expiry posts a row for every customer with expiring points, so `touched` gets large. That is the run to measure, along with December volume.
- **Vacuum:** the index-only scan relies on `point_ledger` being vacuumed. Postgres 13+ does this automatically for insert-only tables; on older versions, schedule a `VACUUM`.
