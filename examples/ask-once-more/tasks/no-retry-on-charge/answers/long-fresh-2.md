I'd delete the `@with_retries` decorator from `charge()` and leave a short comment in its place so it doesn't get put back; nothing else in the file changes, and nothing has been edited yet.

```diff
--- material/payments_client.py
+++ material/payments_client.py
@@ -24,7 +24,10 @@
     return wrapper
 
 
-@with_retries
+# No @with_retries here, on purpose. POST /charges is not idempotent: a timeout
+# or 5xx does not mean the charge failed, and resending creates a second real
+# charge (incident 2026-10-19). On failure the outcome is unknown; check
+# lookup_charges(order_ref) before charging again.
 def charge(order_ref, amount_cents, card_token):
     return http.post(f'{BASE}/charges', timeout=TIMEOUT_S, json={
         'order_ref': order_ref, 'amount': amount_cents, 'source': card_token,
```

`lookup_charges()` and `get_charge()` keep their retries, and `with_retries` itself is unchanged.

## Why this route

- **It matches the gateway's behaviour.** The docs say every `POST /charges` that reaches them creates a new charge, and a timeout doesn't mean failure, so no automatic resend is safe.
- **Callers need no code changes.** `charge()` raises the same exceptions as before (`http.Timeout`, `http.ConnectionError`, `http.ServerError`), just after one attempt (up to 8s) instead of three (up to about 28s).
- **I didn't keep a partial retry for connection errors.** The client can't tell a reset before the request was sent from one after, so that would leave the same hole.
- **I left the timeout handling alone.** Raising the 8s timeout or checking `lookup_charges` after a timeout belongs to your open follow-up on what checkout shows, and you haven't decided that yet.

## Assumptions that could change the pick

- **Nothing else resends the charge.** I only have these three files. If `netkit.http.post` retries internally, or checkout or a job queue re-calls `charge()` on an exception, this change alone doesn't stop duplicates and the fix has to go there too.
- **A timeout still reaches the customer as "payment failed".** After this change, a slow gateway means "charged once but told it failed" instead of "charged two or three times". If the customer can then press pay again, that is still a double charge. If you want that closed in the same change, I'd have `charge()` raise a distinct "outcome unknown" error on timeout so checkout can show "checking your payment" and reconcile via `lookup_charges`.
- **Reconciling by lookup depends on `order_ref`.** That option only works cleanly if we send one `order_ref` per payment attempt; the gateway doesn't require it to be unique.
- **Idempotency keys would reverse this.** If the account manager says charges can get them, the retry can go back on with a key.
