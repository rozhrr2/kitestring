Not a better one outright, but there is a cheaper one that might be enough, and one check tells you which you need. My earlier plan (index plus incremental recompute) is the one that works whichever part of the job is slow, and I couldn't tell which from the files.

## The check

Find out how the 47 minutes split between the ledger sum and the update loop. The script logs `summing ledger` and `got N customers`, so if those lines reach your cron log with timestamps, the gap between them is the sum and the rest is the loop. If they don't, run the `SELECT ... GROUP BY` on its own in `psql` with `\timing`; it is read-only.

## What the answer decides

| If the time is mostly in… | Do this | Effort |
|---|---|---|
| The update loop | Only swap the loop for the single set-based `UPDATE` (my script, always in `--full` mode). | Script change only: no index, no lookback, no weekly job. |
| The ledger sum | The full plan from before: index on `customer_id` plus incremental recompute. | Index build on 41M rows, a weekly cron entry, and confirming `created_at` is always insert time. |

- **Script-only version:** it has nothing to get wrong, because it still recomputes everyone from the whole ledger and just stops doing 380k round trips. The catch is that it still reads the full ledger every night, which grows by 20M+ rows a year, so you would likely be back here later.
- **Full plan:** runtime tracks daily activity (about 9k customers) instead of total ledger size. That is what makes the extra effort worth it if the sum is the slow part, because the script-only change would then save you only a few minutes.

Runtime grew about 8x while the ledger roughly doubled, which makes me suspect the sum, but that is an inference, not a measurement.

## The bigger alternative

You could update `points_balance` at the moment a ledger row is written, in the same transaction or with a trigger. The nightly job then shrinks to a consistency check.

I wouldn't do this for a runtime problem. It touches every code path that posts to the ledger, including the monthly expiry, and it still needs a reconcile job to honour "the ledger wins". It is only worth it if customers seeing a balance up to a day old is itself a problem. I can't tell from the files whether the site already adjusts the balance on earn and redeem.

## My recommendation

Do the check first. If the loop dominates, ship the script-only change and stop there for now. If the sum dominates, go straight to the full plan.
