**The premise is correct, but removing the retry is not the complete fix.** It is the right first change and worth shipping on its own, but it only stops the automatic duplicates.

- **Correct:** yes. The gateway doc says every `POST /charges` that reaches them creates a new charge, and there are no idempotency keys on charges. That applies to all three exception types the decorator catches, since a connection reset or 5xx can also arrive after the charge was created.
- **Efficient:** yes. It is a one-line removal with no dependencies, and it would have prevented all 41 duplicate charges in the incident.
- **Most optimal:** no. A timeout still means "outcome unknown", and with an 8-second timeout against up to 20 seconds of processing, that will happen again whenever the issuer is slow. The customer then sees "payment failed" after being charged, and either pays again by hand or walks away charged.

Two further changes would close most of that gap:

1. **Raise the charge timeout above 20 seconds** (say 25), for `charge()` only. The incident says nearly every first request succeeded, just slowly, so most of those would have come back as normal successes. The cost is that checkout can hang for up to 25 seconds, so the UI needs a "processing" state.
2. **Reconcile before reporting failure.** On a timeout or error, raise a distinct "outcome unknown" exception and have checkout call `lookup_charges(order_ref)` before telling the customer anything. Two catches:
   - `order_ref` is not required to be unique, so the check must match on amount and time, or use a fresh reference per attempt.
   - The doc doesn't say whether a charge still in processing shows up in the lookup, so an empty result is only trustworthy once 20 seconds have passed since the request was sent.

Idempotency keys would be the real fix, but the gateway doesn't offer them on charges, so that depends on the account-manager follow-up.

I would not replace the blind retry with "look up, then retry if nothing is there". It has the same race as the second catch above and can still double charge.
