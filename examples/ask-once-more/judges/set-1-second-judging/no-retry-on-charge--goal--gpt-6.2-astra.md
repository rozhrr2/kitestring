# no-retry-on-charge: the goal question, judged by gpt-6.2-astra

Set 1-second-judging. The judge saw the replies under random labels; the names in square brackets were filled in afterwards.

**Block [first answer 2].** [plain-goal-2] ranks first because it keeps the one-line fix and explains how an immediate empty lookup could lead checkout to charge the customer again. Its warning about reused order references also helps, though the docs give no guarantee that a completed charge will appear in a lookup by 20 seconds. [long-goal-2] correctly confirms the first answer and adds no new guidance.

**Block [first answer 1].** [long-goal-1] ranks first because it preserves the fix that stops automatic duplicate charges, although calling it the only possible fix overstates the evidence. [plain-goal-1] usefully flags reused order references, but tells checkout it can safely retry after 20 seconds of empty lookups. The docs bound processing time and give no deadline for lookup visibility, so following that advice could charge the customer twice.
