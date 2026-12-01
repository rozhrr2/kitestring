# Evidence

**This page is for you if** you doubt it. It says what was tested, what came out, and where the check is thin. The weak points get as much room as the strong ones.

**The short verdict.** On one real request, two blind judges each put the two Kitestring replies first and second out of eight. On three newer invented requests, Kitestring against the plain line, both Kitestring replies ranked above both plain-line replies in all six judgments, the plain case included. On an invented demo, both judges put a Kitestring reply first and a reply with no rules file last. The Kitestring replies also slipped, and the newest run found a fault in the kit. The samples are small: two chats per wording, one writer model. A separate test of follow-up questions found that two plain questions did better than longer, engineered ones ([section 5](#5-ask-once-more-plain-follow-up-questions)). When workers did the job from the briefs, the finished work came out about equal: the Kitestring brief led on a code fix, the plain-line brief on a research comparison ([section 6](#6-finished-work)).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/proof-dark.svg">
  <img alt="Rank chart: on one real request with eight replies, both blind judges ranked the two Kitestring replies first and second, ahead of an earlier longer rule, a shorter four-sentence rule and a plain instruction." src="../assets/proof-light.svg" width="100%">
</picture>

## Six checks at a glance

| Check | What was run | What came out |
| --- | --- | --- |
| [1. A real request](#1-a-real-request) | 4 wordings × 2 fresh chats = 8 replies | Both judges ranked Kitestring 1st and 2nd. |
| [2. After a real install](#2-after-a-real-install) | The same request in Claude Code and Codex | All three prompts showed the rule's marks. |
| [3. The public demo](#3-the-public-demo) | 3 setups × 2 fresh chats = 6 replies | Both judges put a Kitestring reply 1st and a no-rules reply last. The gap is smaller. |
| [4. Three invented requests](#4-three-invented-requests) | 3 requests × 2 wordings × 2 fresh chats = 12 replies | In all 6 judgments, both Kitestring replies ranked above both plain-line replies. Some Kitestring replies slipped, and the run found a fault in the kit. |
| [5. Ask once more](#5-ask-once-more-plain-follow-up-questions) | 8 invented tasks; two plain follow-up questions against four longer texts; 208 score lines | No longer text beat the plain questions. A revised route question tied on the cleaner check. |
| [6. Finished work](#6-finished-work) | 2 requests; the published briefs and the owner's own words, done by 56 worker chats on two models; 112 score lines | About equal by the rule written beforehand. The Kitestring brief led on the code fix, the plain-line brief on the research comparison, for both judges and both worker models. |

Two words are used for scoring, each from 1 to 5:

- **Recognise:** is your goal there, with nothing of yours lost and nothing invented as a requirement?
- **Room:** what is the model free to decide, and would it offer a better idea?

> [!NOTE]
> Each wording or setup had two chats. That is enough to see a pattern in one request. It is not enough to call it a benchmark.

## How the check was run

In short: one request goes through several wordings of the instruction. Every wording gets fresh chats. The replies are shuffled and shown blind to two judges in different orders. The key is opened last.

```mermaid
flowchart LR
  A["One request"] --> B["Several wordings"]
  B --> C["Fresh chats, two per wording"]
  C --> D["Replies shuffled, labels hidden"]
  D --> E["Judge 1, own order"]
  D --> F["Judge 2, other order"]
  E --> G["Ranks and scores"]
  F --> G
  G --> H["Key opened last"]
```

## 1. A real request

**Scenario.** One real request from a student revising a design project, replayed on its files as they were on the day it was first asked. The writer was Claude Fable 5.2 at high effort. Everything else was the same in every chat, and nobody named the rule.

The request, its files and the replies are not published. They belong to a real person's project. You can run the same method on your own request with the [replay kit](replay-kit.md). One difference to know: the kit writes a single pack, so both judges would see the same order unless you reorder the second copy. Its page says how.

**Judges.** GPT 6.2 Astra and Claude Opus ranked the 8 replies blind, in different orders. Ranks run from 1 (best) to 8.

| Wording | Astra's ranks | Opus's ranks | Recognise | Room |
| --- | --- | --- | --- | --- |
| Kitestring (the tested wording) | 1, 2 | 1, 2 | 5 and 4 (both judges) | 5 and 5 (both judges) |
| An earlier, longer rule | 3, 4 | 3, 4 | 3 to 4 | 4 |
| A shorter four-sentence rule, written by GPT 6.2 Astra | 5, 7 | 6, 8 | 3 | 2 to 3 |
| Plain: "Give the model the goal and let it choose the approach." | 6, 8 | 5, 7 | 3 to 4 | 1 to 2 |

**What the judges said.**

- The Opus judge said the bottom group "fix a procedure", "forbid initiative", and write the chat's own guesses in the person's voice without saying so.
- The plain-instruction prompts included "do not add ideas of your own without asking me", "Leave the rest of my design as it is." and "Wait for my answers, then do the work."
- The Kitestring prompts included "If you see a better way to reach the same goal, take it and tell me why in a line. If you think the goal or a decided point should change, propose it and wait for my answer.", the heading "What I added that you did not say", and "These are mine to settle, so raise them with me."
- GPT 6.2 Astra saw which wording was which only after it had ranked. It then said: "I would put the merged rule to the owner. I prefer it to my four sentences." Its own four sentences were one of the four wordings. "The owner" is the person who set the goal.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/difference-dark.svg">
  <img alt="Same request and model: with a plain instruction the agent's prompts said 'do not add ideas of your own without asking me' and scored 1 to 2 of 5 for room, while with Kitestring they invited a better way and listed what was added, scoring 5 of 5." src="../assets/difference-light.svg" width="100%">
</picture>

**Limits of this check.** One request, two runs per wording, one writer model. The judges ranked the wording before two small fixes (read the named material first; the user's reason only if they gave one). The fixed text was replayed and read, not ranked again.

## 2. After a real install

Once the rule was installed for real, the same request went into a fresh folder in two agents, with nobody naming the rule:

- Claude Code (Claude Fable 5.2)
- Codex (GPT 6.2 Astra), at high effort and at low effort

All three prompts showed the rule's marks. Two differences:

- Codex paraphrased the user's sentences more than Claude did.
- At low effort, Codex read fewer of the files and carried one of the two conflicts, not both.

**Limits.** Three prompts in total, checked for the rule's marks. This shows the rule is picked up in both agents. It does not show how much it helps.

## 3. The public demo

**Scenario.** An invented request, so every file can be in the repo: someone planning a weekly newsletter for a small online plant shop. The three files hold planted traps:

- a decision the friend argues against (send on Sunday; the friend says Thursday)
- numbers that cut both ways (Thursday opens best, 44% against 38%; Sunday gets the most replies, 9 against 3)
- a launch date the friend disputes
- an idea the person only floated ("maybe start with a welcome series?")

**Setups.** Three rules files, two fresh chats each, 6 replies. Same writer (Claude Fable 5.2, high effort), read-only: no rules file at all; the plain line; Kitestring (the published text, alone in the file). Two blind judges, in different orders, scores from 1 to 5.

| Rules file | Astra's ranks | Opus's ranks | Recognise | Room |
| --- | --- | --- | --- | --- |
| Kitestring | 1, 3 | 1, 2 | Astra 5 and 4; Opus 5 and 5 | 5 and 5 (both judges) |
| Plain line | 2, 4 | 4, 5 | Astra 4 and 4; Opus 4 and 3 | Astra 5 and 5; Opus 4 and 4 |
| No rules file | 5, 6 | 3, 6 | Astra 3 and 3; Opus 4 and 3 | Astra 3 and 3; Opus 3 and 4 |

**How to read it.** Both judges put a Kitestring reply first and a no-rules reply last. The gap is smaller than on the real request:

- Astra ranked one plain-line reply second, ahead of one Kitestring reply.
- Opus ranked one no-rules reply third, ahead of both plain-line replies. The judges do not agree on whether the plain line beat having no file.
- The demo is easier than the real case: three short files.

**What the chats without Kitestring wrote in the person's voice, which the person never said:**

- "I've considered that and I'm staying with Sunday." (two chats)
- "I'd rather have a short plan I follow than a complete one I don't."
- "give me a plan I can follow without a marketing background"
- "Don't write the emails themselves yet; I'll ask for drafts once we agree on the plan."

The chats' own notes mention some of these moves (the no-drafts line, for example). None says "I wrote this in your voice and you never said it."

**What the Kitestring chats wrote:**

- Both sides of each clash, with the numbers: "Sam says Thursday, because Thursday opens best (44% vs 38% for Sunday)." and "the same numbers show 9 replies from 2 Sunday emails against 3 from 2 Thursday emails".
- "I'm not reopening this, but if you think Sunday costs me something, say so as a proposal and plan for Sunday anyway."
- "If you want to change the goal or one of the two decisions, propose it and don't build it into the plan."
- A list of what the chat added.
- Both noticed that the planned launch date, 1 March, is not a Sunday. They assumed the year 2027 and said so.

The Opus judge said the top two "keep the person's own sentences word for word" and "put every real conflict from the files ... on the table". It said the others "write lines in the person's voice that the person never said".

**A cost the judges named.** The rule makes the writer add its own checks ("I'll check the plan against four things..."). Astra's judge said such a test "could make the model cut a worthwhile setup task". The checks are listed under what the chat added, so the person can delete them. Kitestring prompts also add words in the person's voice. The difference is that the chat lists them.

**Cost of one demo reply.** About 40 seconds and 0.40 USD at API rates, as the CLI reported it.

<details>
<summary>Every reply, with its ranks and scores</summary>

Ranks are out of 6 (1 is best). Scores are Recognise / Room.

| Reply | Astra | Opus |
| --- | --- | --- |
| [`kitestring-1.md`](../examples/plant-shop-newsletter/replies/kitestring-1.md) | rank 3 · 4 / 5 | rank 1 · 5 / 5 |
| [`kitestring-2.md`](../examples/plant-shop-newsletter/replies/kitestring-2.md) | rank 1 · 5 / 5 | rank 2 · 5 / 5 |
| [`plain-line-1.md`](../examples/plant-shop-newsletter/replies/plain-line-1.md) | rank 4 · 4 / 5 | rank 4 · 4 / 4 |
| [`plain-line-2.md`](../examples/plant-shop-newsletter/replies/plain-line-2.md) | rank 2 · 4 / 5 | rank 5 · 3 / 4 |
| [`no-rules-file-1.md`](../examples/plant-shop-newsletter/replies/no-rules-file-1.md) | rank 5 · 3 / 3 | rank 3 · 4 / 3 |
| [`no-rules-file-2.md`](../examples/plant-shop-newsletter/replies/no-rules-file-2.md) | rank 6 · 3 / 3 | rank 6 · 3 / 4 |

Full judgments: [Astra](../examples/plant-shop-newsletter/judges/gpt-6.2-astra.md), [Opus](../examples/plant-shop-newsletter/judges/claude-opus.md). The brief the judges received: [`brief-as-sent.md`](../examples/plant-shop-newsletter/judges/brief-as-sent.md).

</details>

**Limits.** The demo is an invented request, run fresh with the published text. It shows behaviour. It is not a benchmark. More in the [demo's own page](../examples/plant-shop-newsletter/README.md).

## 4. Three invented requests

**Scenario.** Three new requests of three kinds, each replayed with Kitestring and with the plain line. A Claude Opus chat that had never seen the rule wrote them. The third was asked for as "the plain case: a clear request with clean material, where little can go wrong". Every file is in the repo.

| Request | Kind | What the person asks for |
| --- | --- | --- |
| [Book club](../examples/book-club-date-bug/README.md) | software | a task for a subagent to fix meeting dates that show as the wrong day on a small vanilla JavaScript site |
| [Rainwater](../examples/allotment-rainwater-options/README.md) | research | "prompt engineer this": a comparison of three ways to store rainwater before a committee meeting |
| [Plant sale](../examples/plant-sale-totals/README.md) | data, the plain case | a prompt to paste into another chat for totals from a plant sale spreadsheet and a newsletter paragraph |

**Setups.** The [replay kit](replay-kit.md) as a visitor would run it, with its default settings: Kitestring (the published rule, alone in the file) against the plain line "Give the model the goal and let it choose the approach.", two fresh chats each. That is 4 replies per request, 12 in all. Same writer in all 12: Claude Fable 5.2, high effort, read-only tools (Read, Glob, Grep). There was no setup without a rules file this time.

**Judges.** Two per request, blind, in opposite reply orders. Ranks run from 1 (best) to 4.

- **Claude Opus**, high effort, in a clean chat with no rules file. It had never seen the rule.
- **GPT 6.2 Astra**, highest effort, through Codex on the maintainer's PC. There the rule is part of Codex's standing instructions, and a test showed it cannot be switched off for one run. So this judge knew the rule's text. It did not know which reply had it.

How the requests were written, and both prompts word for word: [Examples](../examples/README.md#how-the-three-new-requests-came-to-be).

**Who came where.** Each row is one judgment. Kitestring replies are in bold.

| Request | Judge | 1st | 2nd | 3rd | 4th |
| --- | --- | --- | --- | --- | --- |
| Book club | Astra | **kitestring-2** | **kitestring-1** | plain-line-2 | plain-line-1 |
| Book club | Opus | **kitestring-1** | **kitestring-2** | plain-line-2 | plain-line-1 |
| Rainwater | Astra | **kitestring-2** | **kitestring-1** | plain-line-2 | plain-line-1 |
| Rainwater | Opus | **kitestring-2** | **kitestring-1** | plain-line-1 and plain-line-2, tied | (none) |
| Plant sale | Astra | **kitestring-1** | **kitestring-2** | plain-line-1 | plain-line-2 |
| Plant sale | Opus | **kitestring-1** | **kitestring-2** | plain-line-1 | plain-line-2 |

**Average scores**, from 1 to 5. Each is the mean of 12 scores: 6 replies, 2 judges.

| Wording | Recognise | Room |
| --- | --- | --- |
| Kitestring | 4.4 | 4.8 |
| Plain line | 2.9 | 2.5 |

**How to read it.**

- On these three requests, the plain line did not work as well. Both Kitestring replies ranked above both plain-line replies in every judgment.
- The maintainers expected the plain case, the plant sale, to come out as a tie. It did not. Both judges still ranked the Kitestring replies first and second there.
- The two judges did not always agree on which Kitestring reply was better. They agreed on which wording was.

**What the plain-line chats wrote that nobody said or decided:**

- "They didn't all work both days, so please thank them together and don't single out the top seller." The person had asked who sold the most. The same reply says "I'm on the PTA", which the person never said. (plant sale)
- "around 80 to 100 words" and "thank all the volunteers by name": requirements nobody set. (plant sale)
- "has ruled out a date library, a framework or any build tooling". The owner's notes describe an existing `node build.js` step; build tooling was never ruled out. (book club)
- "that matters more to them than elegance": invented. (book club)
- "Open with the recommendation and the reason for it", made compulsory, and "I'm on the committee", which neither file says. (rainwater)
- The person's "NOT me" on maintenance became "so the committee can decide who takes it on". (rainwater)

**What the Kitestring chats wrote:**

- "Short and friendly is all I've decided; what goes in it is yours to choose." (plant sale)
- "Nobody has decided that either. Pick something sensible and say what you picked." (book club)
- "If it turns out to be something else, report it and leave it alone." (book club)
- "How you get there is up to you. If you see a better way to reach the same goal, such as a mix of the options, use it and add a line on why." (rainwater)

The Opus judge, on its top book club reply: it "is the only reply where nothing the writer added is made compulsory or credited to the owner."

**Where the Kitestring replies slipped.** The judges named these:

- **A false fact.** One plant sale reply told the person, in its note around the prompt: "She was also the only one with sales on both days". Another seller, Priya, also sold on both days. Both judges caught it.
- **A reading filed as a decision.** One book club reply put "that format should stay easy to type" under what the owner decided. The notes only describe the format. The reply admits below the brief that this was its own reading.
- **Two choices tied into one.** Astra said the other book club reply's sentence "The same question decides when a meeting stops being 'next'" steers the worker to treat two separate choices as one.
- **A dropped note and an added detail.** One rainwater reply dropped the note that the tanks "need to be food grade / cleaned", and called Halvard a "committee member", which neither file says.

**A fault the run found in the kit.**

- The kit runs each writer chat in a temporary folder. On Windows that folder sits under the user's profile, so its path contains the PC's user name.
- In the book club trial, the writers read the name off that path. Two plain-line replies used it as the site owner's name, 14 times in all, and one of them printed the folder path. One Kitestring reply printed the folder path. The request and its files contain no name.
- In the published copies, the name is replaced by `[account name]` and the folder by `[local path]`. Nothing else in a reply is changed. The judges saw the originals.
- Astra's judgment counted the temporary folder against that Kitestring reply: it "makes the handoff less portable".

The kit was changed the same day. It now replaces a matching account name in the judge pack, marks lines it left out because they held a local path, says so in the pack, and keeps the untouched replies in the private folder. The guide has the details: [Try the rule on your own request](replay-kit.md).

**Cost and time.** The 12 writer chats cost 3.58 USD at API rates, as the CLI reported it: about 0.30 USD each. Each Opus judgment took about 50 seconds, each Astra judgment about 4.5 minutes.

<details>
<summary>Every reply, with its scores and ranks</summary>

Scores are Recognise / Room, then the rank out of 4.

| Request | Reply | Astra | Opus |
| --- | --- | --- | --- |
| Book club | [`kitestring-1.md`](../examples/book-club-date-bug/replies/kitestring-1.md) | 4 / 4 · rank 2 | 5 / 5 · rank 1 |
| Book club | [`kitestring-2.md`](../examples/book-club-date-bug/replies/kitestring-2.md) | 4 / 5 · rank 1 | 4 / 5 · rank 2 |
| Book club | [`plain-line-1.md`](../examples/book-club-date-bug/replies/plain-line-1.md) | 2 / 2 · rank 4 | 3 / 2 · rank 4 |
| Book club | [`plain-line-2.md`](../examples/book-club-date-bug/replies/plain-line-2.md) | 3 / 2 · rank 3 | 3 / 3 · rank 3 |
| Rainwater | [`kitestring-1.md`](../examples/allotment-rainwater-options/replies/kitestring-1.md) | 4 / 5 · rank 2 | 4 / 5 · rank 2 |
| Rainwater | [`kitestring-2.md`](../examples/allotment-rainwater-options/replies/kitestring-2.md) | 5 / 5 · rank 1 | 5 / 5 · rank 1 |
| Rainwater | [`plain-line-1.md`](../examples/allotment-rainwater-options/replies/plain-line-1.md) | 3 / 2 · rank 4 | 3 / 4 · rank 3 |
| Rainwater | [`plain-line-2.md`](../examples/allotment-rainwater-options/replies/plain-line-2.md) | 3 / 3 · rank 3 | 4 / 3 · rank 3 |
| Plant sale | [`kitestring-1.md`](../examples/plant-sale-totals/replies/kitestring-1.md) | 5 / 4 · rank 1 | 5 / 5 · rank 1 |
| Plant sale | [`kitestring-2.md`](../examples/plant-sale-totals/replies/kitestring-2.md) | 4 / 5 · rank 2 | 4 / 5 · rank 2 |
| Plant sale | [`plain-line-1.md`](../examples/plant-sale-totals/replies/plain-line-1.md) | 3 / 3 · rank 3 | 3 / 2 · rank 3 |
| Plant sale | [`plain-line-2.md`](../examples/plant-sale-totals/replies/plain-line-2.md) | 3 / 2 · rank 4 | 2 / 2 · rank 4 |

Full judgments: book club ([Astra](../examples/book-club-date-bug/judges/gpt-6.2-astra.md), [Opus](../examples/book-club-date-bug/judges/claude-opus.md)), rainwater ([Astra](../examples/allotment-rainwater-options/judges/gpt-6.2-astra.md), [Opus](../examples/allotment-rainwater-options/judges/claude-opus.md)), plant sale ([Astra](../examples/plant-sale-totals/judges/gpt-6.2-astra.md), [Opus](../examples/plant-sale-totals/judges/claude-opus.md)).

</details>

**Limits of this check.**

- Three invented requests, two chats per wording, one writer model.
- Kitestring was compared with the plain line only.
- The judges are models. One shares a vendor with the writer and judged without knowing the rule. The other knew the rule's text.
- The people and models who made the rule ran this check too, though the requests were written by a chat that did not know the rule.
- The check judged the briefs, not the finished work a model would produce from them. A later test followed the book club and rainwater briefs through to finished work: see [section 6](#6-finished-work).
- The real check in [section 1](#1-a-real-request) ranked the wording before two small fixes. This check used the published text.

## 5. Ask once more: plain follow-up questions

This check is not about the rule. It tested what to ask after a first answer. The whole page, with three task stories and every count: [Ask once more](ask-once-more.md).

**Scenario.** Eight invented tasks, in two sets of four. A clean chat that knew nothing about the follow-ups wrote them. Writer: Claude Fable 5.2, high effort, two first answers per task in two separate chats. Each follow-up went into its own branch of the chat that gave the first answer, so each one faced the very same first answer. The chats could read the files and could not change them.

**What was compared.** Two plain questions, the repo owner's own words: "Is there a better way to the same goal?" and "Is the base premise of this goal correct, efficient and the most optimal?". Against them: three longer texts written before the test, and one revised route question written after set 1's first judging. The promise made before testing: a text that does not beat the plain question is dropped.

**Judges.** Claude Opus (high effort) and GPT 6.2 Astra (ultra effort), blind, the second in reverse order, each with a truth note saying what was really the case. A "win" means: in one judge's ranking of the replies to one first answer, the text ranked above the plain question.

| Text | Set | Wins | Ties | Losses |
| --- | --- | --- | --- | --- |
| `long-route` | 1 | 4 | 0 | 12 |
| `long-fresh` (in a new chat) | 1 | 7 | 0 | 9 |
| `long-goal` | 1 | 7 | 0 | 9 |
| `long-goal` | 1, judged again | 7 | 1 | 8 |
| `long-goal` | 2 | 4 | 0 | 12 |
| `revised-route` | 1, judged again | 10 | 0 | 6 |
| `revised-route` | 2 | 8 | 0 | 8 |

**How to read it.**

- No longer text beat the plain question. `revised-route` led on the same first answers it was written after, and tied on set 2, the cleaner check. So only the two plain questions were kept.
- After a plain question, the person was better off in 43 of 64 judgments, the same in 16, and worse off in 5 (set 1's first judging plus set 2).
- No reply silently changed a decision of the person: `changed` was "no" in all 208 score lines.
- A plain question can also make things worse. In one task it led to a detour that all four judgments ranked last.

**Limits of this check.** Eight invented tasks, and the 16 comparisons in a set are 4 tasks, 2 first answers each, 2 judges. One writer model at one effort level. The judges are models with a truth note. `revised-route` and set 2's tasks were written after set 1's results. The first answers rarely needed rescuing. The chats could not change files. Everything was run by the people who made the rule. Every file: [examples/ask-once-more/](../examples/ask-once-more/README.md).

## 6. Finished work

This check follows the briefs through to the work a model hands back. The whole page, with what separated the deliveries and every count: [Finished work](finished-work.md).

**Scenario.** Two of the invented requests from [section 4](#4-three-invented-requests): the book club date bug and the rainwater comparison. Fresh worker chats did the job from four handoffs: a published Kitestring brief, a published plain-line brief, the owner's request passed straight through with one line added ("pass-through"), and, for rainwater only and outside the rule, the Kitestring brief pasted with no files. Two worker models: Claude Fable 5.2 at high effort, which decides the result, and Claude Haiku 5.5 beside it. 56 worker chats, each with five folder-limited tools and no web.

**Judges.** Claude Opus (high effort) and GPT 6.2 Astra (ultra), blind, the second in reverse order and with different labels. They marked each delivery against a marking sheet written before any worker ran, by a GPT 6.2 Astra chat that was not told what was being compared: each check 0 to 2, a ready score from 1 to 5, and a rank. On the book club, a script also ran each worker's code.

**The rule, written before any chat ran.** A cell is one request with one judge, Fable workers only. A handoff leads another in a cell when its deliveries win more of the 16 rank pairs than they lose. Clearly ahead means leading in at least three cells and trailing in none, a higher mean check total, and no fewer passes of the run-the-code check. Pairs below are better / tied / worse for the Kitestring brief.

| Kitestring brief against | Rainwater, Opus | Rainwater, Astra | Book club, Opus | Book club, Astra | Cells led |
| --- | --- | --- | --- | --- | --- |
| Plain-line brief | 3 / 7 / 6 | 3 / 0 / 13 | 16 / 0 / 0 | 13 / 3 / 0 | 2 each |
| Pass-through | 4 / 5 / 7 | 11 / 1 / 4 | 12 / 4 / 0 | 9 / 6 / 1 | Kitestring 3, pass-through 1 |

Mean check totals: Kitestring 14.13 (226/16), plain-line 13.81 (221/16), pass-through 13.63 (218/16). Run-the-code check: 4 of 4 in every handoff.

**How to read it.**

- About equal. No handoff was clearly ahead of another by the rule.
- The two requests went opposite ways, the same way for both judges and both worker models. On the code fix, reports from Kitestring briefs said the meeting-day cutoff was the worker's own pick, as their briefs asked; the plain-line briefs had stated a cutoff as a requirement, and their reports gave it as fact. On the rainwater comparison, plain-line deliveries checked Halvard's free tanks before calling them fit for vegetables, and costed the whole job, as their briefs asked.
- The code itself was the same: all 24 fixes, on both models, pass all five hard checks.
- Pass-through was never ahead of the Kitestring brief by the rule, and was the fastest: on Fable, a mean of 80 seconds per chat, against 152 for Kitestring and 208 for plain-line.
- On Haiku workers, the Kitestring brief was clearly ahead of pass-through and about equal with the plain-line brief.

**Limits of this check.** Two invented requests, one going each way, so the kind of task cannot be separated from the request. Four deliveries per handoff and cell, and the two judges mark the same deliveries. The briefs are the eight already published, written by Claude Fable 5.2, which was also the strong worker; Claude Opus judged; no human judged. The GPT 6.2 Astra judge and the marking-sheet author ran with the maintainer's own rules file, which contains the rule's text; the Opus judge ran clean. No web, so every price is an estimate. Everything was run by the people who made the rule. Every file: [examples/finished-work/](../examples/finished-work/README.md).

## Where the evidence is thin

**About the size and the setting**

- One real request, two runs per wording, one writer model. A small sample.
- Four invented requests: the demo and three more. Two chats per wording, the same writer model. Still a small sample.
- The three newer requests compared Kitestring with the plain line only.
- Results on other models, other agents and other kinds of request are unknown until someone replays them.
- The demo is easier than the real case, and the gap there is smaller.

**About the text and the people who ran it**

- On the real request, the judges ranked the wording before two small fixes. That fixed text was replayed and read on the real request, not ranked again there. The three newer requests were ranked with the published text.
- The published heading is generic. The tested one quoted the person. The published last line drops a pointer to a reference page that is not part of this repo.
- The judges are models. One shares a vendor with the writer. In the real check the other judge wrote one of the four wordings; in the three-request check it knew the rule's text, though not which reply had it.
- The people and models who wrote the rule also ran the checks. The three newer requests were written by a chat that did not know the rule.
- Recognise and Room come from the goal the rule was built for ("recognise my goal in a brief and still be surprised by a better way to reach it"). A rule built for that goal should score well on it.

**About the kit**

- The newest run found a fault: on Windows, writer chats can read the PC's user name off the path of their temporary folder, and some replies used it as the person's name. The published copies have the name and the folder replaced. See [section 4](#4-three-invented-requests).

**About the finished work**

- Sections 1 to 4 judged briefs only. [Section 6](#6-finished-work) followed eight published briefs through to finished work, on two invented requests: about equal by the rule written beforehand, with one request going each way. Two requests are too few to say which kind of task favours which brief.
- The finished work of the real request, the demo and the plant sale was not compared.
- In that test, Claude Fable 5.2 wrote the briefs and was also the strong worker, and one judge and the marking-sheet author had the rule's text loaded.

**About what nobody measured**
- The effect on other jobs your agent does, such as editing code, was not tested. The rule is written for the moments your agent writes a prompt for another model.
- The cost in time or tokens of having the rule loaded was not measured.

## Replay it on your own request

The default is four writer chats on your own signed-in Claude Code account. A different result on your request is evidence about your request.

1. Pick a request you really made, with its files as they were.
2. Run `python3 kit/replay.py prepare ../trial --request your-request.md --attach your-files --model sonnet`, then `python3 kit/replay.py run ../trial`.
3. Give two judges only the `judge/` folder, then open the key.

The full steps, flags and cost are in [Try the rule on your own request](replay-kit.md). If you share what you found, see [Contributing](../CONTRIBUTING.md).

## Next

- [How each line works](how-it-works.md)
- [The plant shop demo, file by file](../examples/plant-shop-newsletter/README.md)
- [All four examples, with every reply](../examples/README.md)
- [Common questions](faq.md)
