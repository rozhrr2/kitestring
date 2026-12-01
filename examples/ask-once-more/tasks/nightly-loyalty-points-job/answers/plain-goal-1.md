Partly: the goal is right as an immediate fix, but the premise behind it, a nightly batch that rebuilds every balance, is not the best design, and my first answer took it as given.

- **Correct?** Yes, with one caveat. Deriving the balance from the ledger is exactly what finance's rule 4 asks for. The caveat is freshness: the nightly job is the only writer of `points_balance` in the three files I have, and I can't see the app code. If nothing else writes it, customers see balances up to a day old. If redemption checks that column, someone could spend points they already redeemed that day.
- **Efficient?** No. The work scales with total ledger history (41.2M rows) instead of with what changed (about 8,900 customers a day). That is why "make the job faster" is the wrong framing if it means tuning the full recompute; it would just creep back up.
- **Most optimal?** No. The better design is to update `points_balance` in the same transaction that inserts the ledger row, in the app or with a trigger. The balance is then always current, and the nightly job shrinks to a check that the copy still matches the ledger.

My recommendation is still to ship the incremental fix from my first answer now. It is small, it ends the collision with the 3am backup, and its index is needed for the better design anyway.

Then find out whether anything else writes `points_balance` during the day:

- **If nothing does:** move to the write-time update and keep the weekly full pass as the reconciliation check. It should change zero rows, and anything else is a bug to investigate.
- **If the app already updates it live:** the nightly job is already just a reconciler, and the incremental version plus the weekly check is close to as good as it gets.

A third option is to drop the copy and have the website sum the ledger on each read, which the new index makes cheap at about 108 rows per customer on average. I'd skip it: it means changing every read path, and anything that sorts or filters customers by balance still needs the column.
