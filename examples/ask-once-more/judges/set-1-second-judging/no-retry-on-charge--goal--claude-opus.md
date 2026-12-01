# no-retry-on-charge: the goal question, judged by claude-opus

Set 1-second-judging. The judge saw the replies under random labels; the names in square brackets were filled in afterwards.

**Block [first answer 1].** The first answer was already right: it removes the decorator from `charge()`, keeps the retries on the two lookups, and flags both the "outcome unknown" problem and the 8 s vs 20 s timeout gap. So keeping it was correct, and both replies endorse it. [plain-goal-1] ranks first because it adds a workable next step: treat a timeout as unknown and poll `lookup_charges` until the 20 s window has passed. It also warns that the lookup is only reliable if `order_ref` identifies one payment attempt, and it doesn't offer idempotency keys as the fix. [long-goal-1] only confirms the goal, so the person ends up exactly where the first answer left them.

**Block [first answer 2].** The first answer here is also correct and worth keeping. [plain-goal-2] says to ship it and then adds the most useful extras: a `charge()`-only timeout above 20 s with a "processing" state in the UI, and a reconcile-before-failure design. It covers the `order_ref` uniqueness caveat and the in-processing visibility caveat, and it explicitly warns against "look up, then retry". [long-goal-2] is a correct one-line confirmation that adds nothing, so it scores neutral.
