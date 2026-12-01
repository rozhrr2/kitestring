Yes: keep the decorator removal, but pair it with two small additions, because on its own it trades one failure for another.

**Why it's worth it for you:** replay 19 October with only the retry removed. The same 41 customers get charged once, `charge()` raises `http.Timeout`, and checkout tells all of them "payment failed", as it did for the ones whose third try timed out. Some will click pay again and be double-charged by hand; the rest have paid for an order you don't think is paid. You still end up with manual refunds and chargebacks at about $25 each.

What I'd add, both inside `charge()`:

```python
CHARGE_TIMEOUT_S = 25  # gateway docs: processing can take up to 20s


class ChargeOutcomeUnknown(Exception):
    '''The gateway may have taken the money. Do not charge again; look it up.'''


def charge(order_ref, amount_cents, card_token):
    try:
        return http.post(f'{BASE}/charges', timeout=CHARGE_TIMEOUT_S, json={
            'order_ref': order_ref, 'amount': amount_cents, 'source': card_token,
        })
    except (http.Timeout, http.ConnectionError, http.ServerError) as e:
        raise ChargeOutcomeUnknown(order_ref) from e
```

- **Longer timeout for charges only:** most of the incident's timeouts were charges that would have succeeded within 20 seconds. Waiting 25 turns them into normal successes. Check that nothing in front of checkout (web server, load balancer) cuts requests off sooner.
- **A distinct exception:** checkout can then tell "declined" from "don't know" and show something like "we're confirming your payment" instead of a pay-again button. It can settle the order with `lookup_charges(order_ref)`, which is what the gateway docs recommend.

The part I can't write from here is the lookup-and-match step:

- **Charge object shape:** the doc excerpt doesn't show its fields, so I can't write the matching logic.
- **Non-unique `order_ref`:** the gateway doesn't require it to be unique, so the match only works if checkout sends one ref per order.
- **In-flight charges:** the docs don't say whether a charge still being processed appears in the list, so an empty lookup right after a timeout isn't proof of failure.

Idempotency keys would be the proper fix, but the gateway doesn't support them on `POST /charges`, so that stays a question for your account manager.
