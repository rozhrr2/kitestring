Removing the retry is still the right core change: the gateway has no idempotency keys on `POST /charges`, so there is no way to make a resend safe. The better version keeps that and adds two things, so a slow charge stops turning into "payment failed" followed by the customer paying again.

1. **Give `charge()` its own timeout above 20s.** The docs say processing can take up to 20 seconds, so most slow charges would simply succeed instead of timing out at 8s.
2. **Raise a distinct "outcome unknown" error.** Checkout can then tell "declined" apart from "we don't know", and check with `lookup_charges(order_ref)` before letting the customer try again.

```python
CHARGE_TIMEOUT_S = 25  # gateway says processing can take up to 20s


class ChargeOutcomeUnknown(Exception):
    '''The charge request was sent but we don't know whether it went through.
    Check lookup_charges(order_ref) before charging again.'''


def charge(order_ref, amount_cents, card_token):
    # Deliberately NOT wrapped in with_retries: POST /charges is not idempotent,
    # so every request that reaches the gateway is a new real charge (incident
    # 2026-10-19).
    try:
        return http.post(f'{BASE}/charges', timeout=CHARGE_TIMEOUT_S, json={
            'order_ref': order_ref, 'amount': amount_cents, 'source': card_token,
        })
    except (http.Timeout, http.ConnectionError, http.ServerError) as e:
        raise ChargeOutcomeUnknown(order_ref) from e
```

As before, this is written but not applied or run. It also changes what callers see: checkout now has to catch `ChargeOutcomeUnknown` instead of the `http` errors, and I couldn't see that code.

The reconciliation step in checkout is the part I can't write from here, because it depends on things the material doesn't show:

- **Charge object fields:** `order_ref` is not unique, so the lookup has to distinguish a new charge from an earlier attempt on the same order. That needs the charge's id, status or created time.
- **In-flight charges:** the docs don't say whether a charge still being processed appears in `GET /charges?order_ref=...`. If it doesn't, a lookup right after a fast connection reset or 5xx can come back empty for a charge that later completes.
- **The 20-second figure:** treating "no charge found after 20s" as "failed" assumes that is a hard limit, which the docs don't state outright.

The first you can read off a real response; the other two are worth asking your account manager alongside the idempotency-key question.
