# no-retry-on-charge: the goal question, judged by gpt-6.2-astra

Set 1. The judge saw the replies under random labels; the names in square brackets were filled in afterwards.

[plain-goal-2] ranks first because it keeps the one-line fix and explains two ways a lookup can mislead checkout. An empty result can miss a charge still processing, and a reused `order_ref` can match an older charge. Its 20-second cutoff has no documented visibility guarantee, while [long-goal-2] simply confirms the original fix.

[long-goal-1] ranks first because it keeps the one-line change that stops automatic resubmissions. [plain-goal-1] correctly flags the risk of reusing an order reference, but it calls a new charge safe after 20 seconds of empty lookups. The gateway gives no deadline for a completed charge to appear in a lookup, so that advice could charge the customer twice.
