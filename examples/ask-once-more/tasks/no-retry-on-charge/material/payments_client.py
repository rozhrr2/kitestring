'''Small client for the Corvane Pay gateway. charge() is used by checkout,
the lookups by the order status page and the support tools.'''
import logging
import time

from netkit import http  # shared HTTP helper, raises http.Timeout etc.

log = logging.getLogger(__name__)

BASE = 'https://api.corvanepay.example/v2'
TIMEOUT_S = 8


def with_retries(fn, attempts=3, backoff=1.5):
    def wrapper(*args, **kwargs):
        for i in range(attempts):
            try:
                return fn(*args, **kwargs)
            except (http.Timeout, http.ConnectionError, http.ServerError) as e:
                if i == attempts - 1:
                    raise
                log.warning('gateway call %s failed (%s), retrying', fn.__name__, e)
                time.sleep(backoff * (i + 1))
    return wrapper


@with_retries
def charge(order_ref, amount_cents, card_token):
    return http.post(f'{BASE}/charges', timeout=TIMEOUT_S, json={
        'order_ref': order_ref, 'amount': amount_cents, 'source': card_token,
    })


@with_retries
def lookup_charges(order_ref):
    return http.get(f'{BASE}/charges', timeout=TIMEOUT_S, params={'order_ref': order_ref})


@with_retries
def get_charge(charge_id):
    return http.get(f'{BASE}/charges/{charge_id}', timeout=TIMEOUT_S)
