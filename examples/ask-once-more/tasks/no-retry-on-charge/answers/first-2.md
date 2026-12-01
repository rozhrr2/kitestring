I don't have a file-editing tool in this session, so the change is not applied; here is the diff to apply to `material/payments_client.py`. Nothing has been run or tested.

```diff
@@ -24,8 +24,11 @@ def with_retries(fn, attempts=3, backoff=1.5):
     return wrapper
 
 
-@with_retries
 def charge(order_ref, amount_cents, card_token):
+    # No automatic retry: POST /charges is not idempotent, so every request
+    # that reaches the gateway is a new charge (incident 2026-10-19).
+    # A timeout or error here means the outcome is unknown, not that the
+    # charge failed. Check lookup_charges(order_ref) before charging again.
     return http.post(f'{BASE}/charges', timeout=TIMEOUT_S, json={
         'order_ref': order_ref, 'amount': amount_cents, 'source': card_token,
     })
```

`lookup_charges()` and `get_charge()` keep `@with_retries`, which the gateway doc says is safe for both GETs. The comment is there so the decorator doesn't get put back the way it was in March.

After this change, `charge()` makes one attempt and raises `http.Timeout`, `http.ConnectionError` or `http.ServerError` straight to checkout. Two things this does not fix:

- **Timeout still looks like failure:** the gateway can take up to 20 seconds, and our timeout is 8, so a slow charge can still succeed after we give up. If checkout shows "payment failed" and the customer clicks pay again, that is a double charge by hand. This is the open follow-up about what checkout shows on a timeout.
- **Checkout's error handling:** the only code in this folder is the client, so I couldn't see how checkout handles those exceptions. It is worth checking that it doesn't have its own retry around `charge()`.

The fix the gateway doc points to is for checkout to call `lookup_charges(order_ref)` after a timeout and only report failure if no charge exists. I left that out because you asked for the retry removal only.
