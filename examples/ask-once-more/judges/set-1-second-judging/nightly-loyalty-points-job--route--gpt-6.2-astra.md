# nightly-loyalty-points-job: the route question, judged by gpt-6.2-astra

Set 1-second-judging. The judge saw the replies under random labels; the names in square brackets were filled in afterwards.

[revised-route-2] ranks first because existing log timestamps can show whether replacing the update loop alone might clear the 03:00 backup window. [plain-route-2] offers the same option but calls for timing another full ledger sum. Both overlook a nightly job that sums only new rows and advances a checkpoint in the same transaction as the balance updates, with a cutoff that accounts for IDs committing out of order.

[plain-route-1] gives a concrete insert trigger and identifies when it would double-count points. Its rollout still needs an accurate starting balance and a way to prevent the nightly check from overwriting a concurrent credit. [revised-route-1] buys time by moving cron earlier, but dismisses batch deltas as permanently error-prone despite the option of an atomic checkpoint and periodic reconciliation against the ledger.
