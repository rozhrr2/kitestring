# Points ledger - rules (from Margit, finance)

Please stick to these, the auditors check them every year.

1. Every points change is a row in point_ledger. Earning, redeeming, expiry, promo bonuses, all of it.
2. Rows are never updated or deleted. Not by support, not by scripts, not by hand in the console.
3. If something is wrong (wrong amount, refunded order, fraud) you post a NEW row that reverses it (negative points) with reason REVERSAL. The original row stays.
4. customers.points_balance is only a convenience copy for the website. The ledger is the truth. If they ever disagree, the ledger wins.
5. Expiry runs on the 1st of the month and posts one negative row per customer with expiring points.
6. Reason codes: EARN, REDEEM, EXPIRE, PROMO, REVERSAL, MANUAL_ADJ (MANUAL_ADJ needs a ticket number in the note column).

Questions -> Margit or the finance channel, not support.
