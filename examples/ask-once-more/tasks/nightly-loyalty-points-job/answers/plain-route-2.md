Not for the immediate problem: I'd still do the incremental job, because it is the only option that stops the runtime growing with the ledger. There are two real alternatives, one smaller and one bigger, and each wins under a specific condition.

## Smaller: only replace the loop

Use the same single `UPDATE ... FROM (SELECT ... GROUP BY)` statement in full mode every night, with no new index and no lookback window.

- **What it gives you:** a one-file change with no schema change and nothing that can miss a customer.
- **What it costs:** it still reads the whole ledger every night, and the ledger grows by about 20M rows a year, so the problem can come back.
- **When it wins:** if the 380k individual updates are where the 47 minutes go, not the ledger scan. You can find out by timing the existing `SELECT customer_id, SUM(points) ... GROUP BY` on its own. If that takes a couple of minutes, this version is enough for now and the index can wait.

## Bigger: update the balance when the ledger row is written

Every insert into `point_ledger` also adjusts `customers.points_balance` in the same transaction, either in application code or with a database trigger. The nightly job then only checks for drift and should normally change nothing.

- **What it gives you:** the balance is correct immediately instead of up to a day late, and there is no nightly workload left to collide with the backup.
- **What it costs:** it touches the write path of a table the auditors check, so finance should see it first. Every ledger insert now also locks a customer row, which matters for bulk jobs like the monthly expiry. You would still keep a reconcile job, because the ledger has to win any disagreement (rule 4).
- **When it wins:** if the nightly job is the only thing that updates `points_balance` today. In that case a customer who redeems points sees the old balance until 2:15am, and that staleness is a bigger problem than the runtime. I can't tell from the three files whether anything else writes that column.

## What I'd do

Time the `SELECT` once. Then ship the incremental job, or the loop-only version if the scan turns out to be cheap. Only take on the write-time approach if stale balances are actually hurting you; the backup collision alone does not justify it.
