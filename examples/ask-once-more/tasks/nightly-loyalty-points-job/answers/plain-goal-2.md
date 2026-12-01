Partly: making the job faster is the right fix for the backup collision, but a nightly batch is not the best way to keep balances right in the first place.

- **Correct:** yes, for the stated problem. The job does far more work than it needs to, and it will keep growing with the ledger, so moving the cron time would only buy a few months.
- **Efficient:** the incremental version I gave is efficient within the nightly-batch design. It is still unmeasured, and I don't know why runtime grew about 8x while the ledger roughly doubled, so something beyond data growth may be involved.
- **Most optimal:** no. The real goal is in the script's own comment: the website and app show the right number. A nightly recompute means a balance can be up to a day out of date, unless something else also writes `points_balance` during the day, which I can't see from these three files.

The better end state is to update `customers.points_balance` in the same transaction that inserts the ledger row, in application code or a trigger. The nightly job then shrinks to a check that the copy still matches the ledger. That stays within finance's rules, since ledger rows are untouched and the ledger still wins. It is a bigger change, though: it touches every code path that posts points, and I'd tell Margit before adding a trigger to an audited table.

I'd still do the incremental fix first, because it is small and gets you clear of the 3am backup. Whether the larger change is worth it depends on one thing to check: what the redemption flow reads. If it checks `points_balance` rather than the ledger, a customer could spend the same points twice in one day, and write-time updates become a priority rather than a nicety.
