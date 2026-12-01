# nightly_points.py
# cron: 15 2 * * *   (runs as svc_points on db-worker-2)
# Recomputes every customer's points balance from the ledger so the
# website / app show the right number.

import logging

from shopdb import connect

log = logging.getLogger('nightly_points')


def main():
    conn = connect('loyalty')
    cur = conn.cursor()

    log.info('summing ledger')
    cur.execute('''
        SELECT customer_id, SUM(points)
        FROM point_ledger
        GROUP BY customer_id
    ''')
    balances = cur.fetchall()
    log.info('got %d customers', len(balances))

    for customer_id, total in balances:
        cur.execute(
            'UPDATE customers SET points_balance = %s, balance_updated_at = now() '
            'WHERE id = %s',
            (total, customer_id),
        )

    conn.commit()
    log.info('done')


if __name__ == '__main__':
    main()
