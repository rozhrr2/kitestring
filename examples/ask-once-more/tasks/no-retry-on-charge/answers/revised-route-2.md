Yes: keep the decorator removal, but on its own it doesn't get you to "nobody is charged twice". I'd add two things, because of what the next gateway slowdown looks like with only the removal in place.

On 19 Oct, the first request timed out at 8 seconds and the gateway charged the card anyway. With the retry gone, each of those 41 customers would be charged once and, assuming checkout treats a timeout as a failure as the writeup describes, told "payment failed". Many will press pay again, which is the same double charge done by hand, and the rest have paid for an order you think is unpaid.

1. **Give `charge()` its own timeout above 20 seconds** (say 25). The gateway doc says processing can take up to 20, so the 8-second timeout gives up on charges that are about to succeed. This is a one-line change and would have turned most of the incident into slow successes. The catch is that anything in front of checkout (load balancer, worker timeout) must allow a request that long, and I can't see that from here.

2. **Make "unknown" a distinct outcome from "failed".** On a timeout, connection error or 5xx, `charge()` calls `lookup_charges(order_ref)` and returns the charge if it exists. Otherwise it raises something like `ChargeOutcomeUnknown`, so checkout can show "we're confirming your payment" instead of a failure. This is the check the gateway doc tells you to do, and it closes the follow-up about what checkout shows.

Two details matter for the second one:

- **Matching:** `order_ref` isn't unique, so the lookup has to match on amount and recency, not just the reference.
- **Timing:** a lookup right after an 8-second timeout can come back empty while the charge is still processing. That is another reason to raise the timeout first.

Idempotency keys would be the proper fix, but the gateway doesn't support them on charges, so that stays with your account manager.

To write the second change I'd need the fields on the charge object and the checkout code that calls `charge()`.
