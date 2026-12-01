**Not for stopping the automatic duplicates: removing the decorator is the right fix.** The ways that would normally let you keep a retry aren't available here:

- **Idempotency keys:** the gateway doc says they are supported on refunds and payouts only, not on `POST /charges`.
- **Retrying only "safe" failures:** a timeout, a connection reset and a 5xx can all happen after the gateway has accepted the request, so none of the three exceptions `with_retries` catches is safe to resend.

If the goal is the wider one, that no customer is charged twice or told "payment failed" when they were charged, then the removal alone falls short. I would add two things on top of it:

1. **Give `charge()` its own timeout above 20 seconds, say 25.** The doc says processing can take up to 20 seconds, so at 8 seconds we give up on charges that are about to succeed. Most of the 41 incident orders would simply have returned a slow success. The catch is that checkout and anything in front of it (web server, proxy) must tolerate a request that long, which I can't see from here.

2. **On a timeout or error, look the charge up before reporting failure.** Call `lookup_charges(order_ref)` and treat a found charge as success. Two details matter:
   - **Timing:** a lookup straight after the timeout can miss a charge still in progress, so it has to poll until about 20 seconds after the original request was sent.
   - **Matching:** the gateway doesn't require `order_ref` to be unique, so this only works if we send one distinct ref per order.

The same lookup can also run before charging, to refuse a second charge when the order already has one. That covers the customer who clicks pay again, though two near-simultaneous clicks can still slip through.

Only gateway-side idempotency keys would close it completely, which is the open question for the account manager.
