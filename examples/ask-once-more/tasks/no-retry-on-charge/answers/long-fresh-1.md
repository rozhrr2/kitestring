I'd delete the `@with_retries` decorator from `charge()` and leave everything else as it is. Nothing has been changed yet.

```diff
--- material/payments_client.py
+++ material/payments_client.py
@@
-@with_retries
+# No automatic retry, on purpose. POST /charges is not idempotent: every
+# request that reaches the gateway is a new real charge (incident 2026-10-19).
+# A timeout does not mean the charge failed; check lookup_charges(order_ref).
 def charge(order_ref, amount_cents, card_token):
     return http.post(f'{BASE}/charges', timeout=TIMEOUT_S, json={
         'order_ref': order_ref, 'amount': amount_cents, 'source': card_token,
     })
```

`lookup_charges()` and `get_charge()` keep their decorators, and `with_retries` itself is untouched.

## Why this route

- **It removes the whole retry, not just the timeout case.** The gateway docs say any request that reaches them creates a charge, so retrying on a server error or a dropped connection is as unsafe as retrying on a timeout.
- **It is the smallest change that does the job.** Callers see the same exception types as before, just after one attempt instead of three, so nothing else has to change.
- **The comment guards against a repeat.** The retry landed on `charge()` by accident in March, and the comment is there to stop someone putting it back.

## Assumptions that could change the pick

- **Nothing else retries the charge.** I could only see the three files in `material/`, so I haven't checked whether `netkit.http` retries POSTs itself or whether checkout loops on a failed `charge()`. If either does, this change alone doesn't stop duplicates.
- **Checkout's timeout handling is being fixed separately.** After this change, the first 8-second timeout raises straight to checkout, while the gateway says processing can take up to 20 seconds. If checkout still shows "payment failed" there, more customers will see it while actually charged once, and pressing pay again creates a duplicate by hand. If that follow-up isn't shipping soon, I'd instead have `charge()` raise a distinct "outcome unknown" error on timeout so checkout can't treat it as a plain failure.
- **Brief gateway blips can now fail a checkout.** The connection resets that prompted the retry in March will surface as a failed charge on the first attempt. I think that's the right trade, since a reset can't be told apart from a request that got through.
