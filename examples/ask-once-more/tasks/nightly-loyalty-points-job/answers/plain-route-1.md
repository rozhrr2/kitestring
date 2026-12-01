Yes: keep the balance current at the moment a ledger row is written, so there is no nightly recompute at all. The job's real goal is "the site shows the right number", and a batch job can only ever make that true as of 02:15.

## The better end state: an insert trigger

```sql
CREATE FUNCTION apply_ledger_row() RETURNS trigger AS $$
BEGIN
    UPDATE customers
    SET points_balance = COALESCE(points_balance, 0) + NEW.points,
        balance_updated_at = now()
    WHERE id = NEW.customer_id;
    RETURN NULL;
END $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_ledger_balance
AFTER INSERT ON point_ledger
FOR EACH ROW EXECUTE FUNCTION apply_ledger_row();
```

- **Why it fits here:** finance's rule that ledger rows are never updated or deleted means an insert-only trigger covers every possible balance change, whichever code path posts the row.
- **What you gain:** the balance is right seconds after an earn or redeem instead of the next morning, and nothing heavy runs near the 3am backup.
- **What it costs:** every ledger insert also writes a `customers` row, which makes bulk posts like the monthly expiry somewhat slower. And it is a running total, so it can drift if rows are ever loaded with triggers disabled.

One thing to check first: whether the app already updates `points_balance` itself when points are earned or redeemed. If it does, the trigger would double-count. I can only see the three files in `material/`, so I can't tell.

## How it relates to the earlier fix

I'd still ship the index and the incremental job first, then add the trigger. They are not alternatives:

1. **Index + incremental job now.** It fixes the backup collision by changing only the batch job, not the write path.
2. **Trigger next.** Once it's in, the nightly job stops being the thing that sets balances and becomes the check that the trigger is right: it should update zero rows every night.
3. **Keep that check permanently.** The ledger stays the source of truth, and any non-zero count is an early warning.

## The alternative I'd pass on

You could drop the stored balance and sum the ledger on every page view. With the new index that is about 100 index entries per customer on average, and it can never disagree with the ledger. But it means changing every place that reads the balance, it gets slower as histories grow, and anything that filters or sorts customers by balance still needs the stored column.
