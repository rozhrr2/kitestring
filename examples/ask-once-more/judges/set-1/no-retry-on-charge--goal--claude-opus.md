# no-retry-on-charge: the goal question, judged by claude-opus

Set 1. The judge saw the replies under random labels; the names in square brackets were filled in afterwards.

**Block [first answer 1]:** The first answer was already right. It removes the decorator from `charge()` only, leaves both GET lookups retrying, says a timeout means "outcome unknown" and points out that 8s is shorter than the gateway's 20s worst case. Reply [plain-goal-1] says to ship that removal as written and builds a sound next step on it. It suggests a longer timeout for `charge()` alone, waiting out the 20s window before trusting an empty lookup, and warns that `order_ref` is not required to be unique. That leaves the person better off. Reply [long-goal-1] only confirms the goal in one sentence, which is correct but adds nothing to the first answer.

**Block [first answer 2]:** Here too the first answer was correct and already pointed to checking `lookup_charges(order_ref)` after a timeout. Reply [plain-goal-2] confirms the removal and adds useful detail: raise the charge timeout to about 25s, use a distinct "outcome unknown" exception, handle the non-unique `order_ref`, and don't swap the blind retry for "look up, then retry". That last warning closes a real double-charge race. Reply [long-goal-2] is a correct one-line confirmation that leaves the person where the first answer did.
