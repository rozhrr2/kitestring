I don't have a file-editing tool in this session, so the change is written below as a diff for `material/payments_client.py` but not applied or run.

```diff
@@ -24,8 +24,11 @@ def with_retries(fn, attempts=3, backoff=1.5):
     return wrapper
 
 
-@with_retries
 def charge(order_ref, amount_cents, card_token):
+    # Deliberately NOT wrapped in with_retries: POST /charges is not idempotent,
+    # so every request that reaches the gateway is a new real charge (incident
+    # 2026-10-19). A timeout or 5xx here means "outcome unknown", not "failed";
+    # check with lookup_charges(order_ref) before charging again.
     return http.post(f'{BASE}/charges', timeout=TIMEOUT_S, json={
         'order_ref': order_ref, 'amount': amount_cents, 'source': card_token,
     })
```

`lookup_charges()` and `get_charge()` keep `@with_retries`, which the gateway docs say is safe for both GETs. The comment is there so nobody puts the decorator back, as happened in March.

This stops the automatic duplicates, but two things from the incident remain open after this change:

- **A timeout still looks like a failure.** `charge()` now raises `http.Timeout` on the first slow response, and the gateway may still complete that charge. If checkout shows "payment failed" and the customer clicks pay again, that is a double charge by hand. This is your open follow-up on what checkout shows on a timeout; the docs point to checking `GET /charges?order_ref=...` first.
- **The 8s timeout is shorter than the gateway's processing time.** The docs say a charge can take up to 20 seconds when the issuer is slow, so `TIMEOUT_S = 8` will produce these unknown outcomes whenever that happens. A separate, longer timeout for `charge()` alone (above 20s) would make them much rarer, at the cost of a longer wait at checkout.

The only reference to `charge()` in this directory is the client itself, so I couldn't see how the checkout caller handles the exception.
