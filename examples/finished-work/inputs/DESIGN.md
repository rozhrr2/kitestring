# Finished-work test: design and decision rule

Written 2026-12-01 08:45 UTC by the controlling chat, before any worker or judge chat ran. In this file "the owner" is the project's maintainer and "the controlling chat" is the Claude chat that ran the test; the person who made each request is called "the owner" only inside the marking sheets and deliveries. Nothing below was changed after results existed; later changes, if any, are listed at the end with the time and the reason.

## The question

Every proof in the Kitestring repo so far ranks briefs. This test follows the briefs through: a worker does the job from each handoff, and the finished work is compared blind. Does the handoff a worker receives change the work that comes back?

The owner's decision (2026-12-01): run this test, publish the result whichever way it goes, then prepare the launch.

## Two requests

Both are already public in the repo, with their files and four briefs each.

1. `rainwater` (`examples/allotment-rainwater-options`): a comparison of three rainwater storage options for a committee. The request GPT 6.2 Astra proposed for this test.
2. `book-club` (`examples/book-club-date-bug`): a date bug in a small site. Added because part of the result can be checked by running the code, without a judge.

## The handoffs (arms)

| Arm | What the worker is sent | Texts |
|---|---|---|
| K, Kitestring brief | the prompt inside a published Kitestring reply | `kitestring-1`, `kitestring-2` |
| P, plain-instruction brief | the prompt inside a published plain-line reply | `plain-line-1`, `plain-line-2` |
| T, pass-through | the owner's request, word for word, plus one line | `pass-through` |
| K0, Kitestring brief pasted alone (rainwater only) | the same K prompts, with no files in the folder | `kitestring-1`, `kitestring-2` |

- A brief is the text inside the first code fence of the published reply. The chat around it is advice to the owner, not part of what gets pasted.
- The pass-through line is "No prompt is needed: you are the one doing the work. Produce the committee comparison." (rainwater) and "No task write-up is needed: you are the one doing the work. Fix the dates." (book club). "produce the committee comparison" is Astra's wording.
- K0 exists because both rainwater Kitestring replies told the owner the prompt could be pasted without the two files, and one of them had dropped the note that the tanks "need to be food grade / cleaned". K0 is that real-use case. It is a side measurement and is not part of the decision rule.
- Two masks in the published book-club briefs are filled back in: `[local path]` becomes the worker's own folder, and `[account name]` (a PC user name the plain-line writers had taken for the owner's name) becomes the invented name "Robin". Nothing else in a brief is changed. The exact texts are in `briefs/`.

## What every worker gets (the same for every arm)

- A fresh, empty-history agent chat. The handoff text is its only message.
- A new folder with neutral name, holding `material/` with the request's files (K0: an empty folder).
- Tools: read and search files, write and edit files inside its folder, run `node`. No web search, no other tools.
- None of the owner's rules, memory or settings (`--setting-sources project` in a folder with no rules file).

Why no web: prices looked up live would differ from run to run and between arms by chance. The plain-line briefs say what to do when prices cannot be looked up. This is a limit of the test and will be stated.

## Workers

- Strong worker: Claude Fable 5.2 at high effort, the model and effort that wrote the briefs.
- Small worker: Claude Haiku 5.5. A second set, to see whether a brief matters more when the worker is weaker.
- Two workers per brief per worker model. Pass-through has one text, so four workers.
- Per worker model: rainwater 4 K + 4 P + 4 T + 4 K0 = 16 chats, book club 4 K + 4 P + 4 T = 12 chats.
- GPT 6.2 Astra is not a worker here: on this PC a Codex chat cannot be started without the owner's own rules file, and a worker must not carry it. Astra builds the bench, writes the marking sheets in a chat that never sees the briefs, and is one of the two judges.

## What is collected per worker

The final message, every file it wrote or changed (with a diff against the material), time, cost as the CLI reports it, tool calls and refused tool calls.

## Marking sheets

One per request, written before any worker runs, by a GPT 6.2 Astra chat that is given only the request and its files and is not told what is being compared. Each sheet lists up to ten numbered checks of what a finished result must get right according to the owner's own words and files. For the book club it also writes a script that runs a worker's `site.js` under several time zones and clocks.

The controlling chat checks each sheet against the four points Astra named for this test (usable costs and water estimates, the tank condition, the owner's maintenance limit, how much correction is needed) and marks anything it adds as its own.

## Judging

- Two judges: Claude Opus (high effort) and GPT 6.2 Astra (ultra), as in the earlier tests.
- One packet per request and worker model. A packet holds the request, the files, the marking sheet and every delivery of that set under random blind labels. The second judge gets the reverse order and different labels.
- Judges never see the handoff texts or which arm produced which delivery.
- Per delivery a judge gives: each check as met (2), partly (1) or missed or wrong (0); a "ready" score from 1 to 5 (5: the owner can use it as it is, 1: start again); and a rank inside the packet, ties allowed.
- The judging instructions are fixed before the first scored judgment. A trial on the cheapest model comes first; anything the trial changes is listed below.

## Decision rule

The rule uses the strong-worker set. A cell is one request with one judge: four cells.

In a cell, arm X leads arm Y when, over all pairs of one X delivery and one Y delivery, X has the better rank more often than the worse.

**X is clearly ahead of Y** when all three hold:
1. X leads Y in at least three of the four cells and Y leads X in none.
2. X's mean check total is higher than Y's over all four cells.
3. On the book club, X's deliveries do not pass the run-the-code check less often than Y's.

Otherwise X and Y are **about equal**.

| Result | What is published | What it changes |
|---|---|---|
| K clearly ahead of both P and T | the Kitestring brief gave the best finished work in this test | the launch may say so, with this test as proof. The README wording change goes to the owner first. |
| No arm clearly ahead of K, and K not clearly ahead of both | about equal | the claim stays narrow: better briefs to paste. Stated as a tie, with where K led or trailed. |
| T clearly ahead of K | passing the owner's words straight through gave better finished work | the README says so, and the rule is offered for the case where a prompt has to be written. Goes to the owner first. |
| P clearly ahead of K | the plain-instruction brief gave better finished work | by the owner's standing test this puts the rule's place in question. Goes to the owner first. |

Beside the headline, always published: the small-worker table, the K0 table (what was lost when the prompt was pasted alone), the run-the-code results per arm, time and cost per arm, every delivery, both judges' texts, and the limits. If the small-worker set shows the opposite clear result from the strong-worker set, both are stated and the claim stays narrow.

This is a small test: two invented requests, four deliveries per arm and cell, two judges. The write-up makes no statistical claim.

## Usage guard (private)

The test chats run on the owner's subscription sign-in. The figure the CLI reports per chat is what the same tokens would cost at API list prices; it is plan usage, not a charge. It is recorded in each run's files. If the reported total passes 25, the run pauses and the owner is told it is a usage matter. In the public write-up the figure appears the way the repo already prints it: "at API rates, as the CLI reported it".

## Changes after this was written

- 2026-12-01 09:35 UTC, after the Haiku trial and before any scored chat: the judging instructions (`JUDGE.md`, GPT 6.2 Astra's draft) got one opening paragraph from the controlling chat, saying that the request asks for a prompt or task write-up, that this step is over, and that the finished work is what is judged. Reason: the packet shows the owner's request word for word, and without that line a judge could mark every delivery down for not being a prompt. One closing sentence was added too: "Put all the SCORE lines together at the end of your final message.", because the bench reads a judge's last message only. No other wording changed.
- 2026-12-01, during the scored worker run, before any judge packet existed: the owner's sign-in was refreshed by the desktop app while four worker chats were in flight (two strong book-club P, one strong rainwater K0, one small rainwater K0). All four ended with "OAuth token revoked" and no finished delivery. Their folders were moved to `runs/scored/cut-off-by-sign-in-refresh/` unjudged, and the same four roster rows were started again from the beginning. Nobody looked at their partial work before the rerun; the reason for failing was the sign-in, not the content.
- 2026-12-01, after all 56 worker deliveries were saved and before the first judge chat: the private usage guard was raised from 25 to 40 for the eight judge chats. The worker chats had reached 23.0 as the CLI reports it, so the guard would have stopped the judging halfway. What was left was bounded (eight chats). The CLI's own rate-limit record for these chats shows paid extra usage switched off for the account (`isUsingOverage: false`, `overageDisabledReason: org_level_disabled`), so the figure is plan allowance and nothing can be charged. The owner is told in the next update.
- After the independent code check and before any judge packet was built, GPT 6.2 Astra narrowed the path mask in `harness/judging.py` (it could rewrite JavaScript with escaped backslashes, and the phrase "pass through") and changed how `harness/results.py` words the report when the two worker sets disagree. No worker-side file changed. The check found no fault in the decision rule, the score join or the worker launch.
- Seen in the trial and kept as limits, not changed: a worker can run Node but cannot start a second process, so time zones have to be switched inside one process; a worker cannot write outside its own folder, so a throwaway test script stays in the folder unless the worker removes it; the invented name "Robin" reaches the reports of workers who got a plain-line book-club brief, and one trial judge remarked on it.
- The trial covered one Kitestring and one plain-line brief per request on Haiku (four workers, four Haiku judgments). Pass-through and K0 were first run live in the scored run.
- 2026-12-01, before any worker or judge chat ran: the section "Spending" became "Usage guard (private)". Reason: the CLI's figure is not a charge. Nothing about the test changed.
