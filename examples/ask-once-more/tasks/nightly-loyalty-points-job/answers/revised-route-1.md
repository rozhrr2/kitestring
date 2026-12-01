No, I'd keep the index plus incremental recompute as the main fix, and add one stopgap: move the cron start earlier now. I looked at three alternatives and none beats it for your situation.

## Why the plan is worth the effort for you

- **Almost all of the nightly work is redundant.** Only 8,871 of 382,940 customers (about 2.3%) had ledger activity yesterday, yet the job re-sums and rewrites all of them.
- **The ledger can only grow.** Finance's rule 2 forbids deleting rows and you add 55–65k a day, so any design that reads the whole ledger gets slower forever. The 6 → 22 → 47 minute trend is accelerating.
- **The cost is small.** It is one index and a rewrite of a 20-line function, and the ledger stays the source of truth.

## What I'd add

Move the cron start earlier as a stopgap (for example 01:15). 02:15 plus 47 minutes is already 03:02, December is heavier, and building and testing the index will take a few days. Check when the monthly expiry job runs on the 1st first, so the points job still runs after it; I can't see that schedule from here.

## Alternatives I'd pass on

- **Single-statement update only, no index.** This is the least-effort version: no schema change, deployable today. It only helps if the per-customer update loop is most of the 47 minutes, which the gap between the `summing ledger` and `got N customers` log lines will tell you. Even then it only buys time, because the full scan keeps growing.
- **Trigger that updates the balance on every ledger insert.** This gives live balances and removes the nightly batch. But it puts new code on the write path of an audited table, the copy can drift because it is maintained by deltas, and you still need a reconcile job. I'd only do it if stale balances are a problem in their own right.
- **Running delta (`balance += points since last run`).** It needs no new index, but any missed or double-counted row becomes a permanent error in the balance. That is the wrong trade when the ledger is supposed to win every disagreement.

## One thing worth checking

With no index on `customer_id`, nothing can cheaply sum one customer's ledger today. So the redeem path is presumably trusting `points_balance`, which is up to a day old unless the app also updates it live. If that is the case, the same index would let redemption check the ledger directly. I can't see the app code, so this is an inference, not a finding.
