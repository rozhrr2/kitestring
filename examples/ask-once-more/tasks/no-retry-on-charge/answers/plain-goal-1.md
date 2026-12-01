Yes, the premise is correct: removing the retry is the right first move, but on its own it is not the best end state.

**Why it's correct.** The gateway docs say every `POST /charges` that reaches them creates a new charge, and that a client timeout doesn't mean the charge failed. A blind retry on a call like that can't be made safe. The same applies to the other two errors `with_retries` catches: a connection reset mid-request or a 5xx also leaves the outcome unknown. So removing the decorator entirely, rather than narrowing it to some error types, is right.

**Why it's efficient.** It is a one-line change with no new behaviour to test, and it removes the exact mechanism behind all 41 affected orders. Nothing else gets you that much safety that fast.

**Why it's not optimal.** It trades one problem for a smaller one rather than closing it:

- **The retry moves to the customer.** A timeout now surfaces after 8s on the first slow response. If checkout treats that as a failure and the customer pays again, you get the same double charge, just triggered by hand.
- **The March problem comes back for charges.** Connection resets during a gateway deploy will now fail checkout outright instead of being absorbed.

**What the better version looks like.** Treat an error from `charge()` as "unknown" and resolve it before doing anything else:

1. Give `charge()` its own timeout above the documented 20s processing window, so unknown outcomes become rare.
2. On timeout or 5xx, poll `lookup_charges(order_ref)` until that window has passed. A lookup made straight away can miss a charge that is still processing.
3. If a charge appears, return it as a success. If none does, report a failure, and only then is a retry safe.

Two caveats on that design:

- **`order_ref` must identify one payment attempt.** The gateway doesn't require it to be unique, so if the same reference is reused across attempts, the lookup can't tell which charge is which. I can't see how checkout generates it.
- **It narrows the gap but doesn't close it.** Only idempotency keys on `POST /charges` would, and the docs excerpt says they're supported on refunds and payouts only. That makes your account-manager follow-up worth pursuing.

I'd ship the removal now as written and do the lookup-on-timeout work as the real fix, since it also answers the open follow-up on what checkout shows on a timeout.
