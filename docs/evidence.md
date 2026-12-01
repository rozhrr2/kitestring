# Evidence

**This page is for you if** you doubt it. It says what was tested, what came out, and where the check is thin. The weak points get as much room as the strong ones.

**The short verdict.** On one real request, two blind judges each put the two Kitestring replies first and second out of eight. On an invented demo, both put a Kitestring reply first and a reply with no rules file last. The samples are small: two chats per wording.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/proof-dark.svg">
  <img alt="Rank chart: on one real request with eight replies, both blind judges ranked the two Kitestring replies first and second, ahead of an earlier longer rule, a shorter four-sentence rule and a plain instruction." src="../assets/proof-light.svg" width="100%">
</picture>

## Three checks at a glance

| Check | What was run | What came out |
| --- | --- | --- |
| [1. A real request](#1-a-real-request) | 4 wordings × 2 fresh chats = 8 replies | Both judges ranked Kitestring 1st and 2nd. |
| [2. After a real install](#2-after-a-real-install) | The same request in Claude Code and Codex | All three prompts showed the rule's marks. |
| [3. The public demo](#3-the-public-demo) | 3 setups × 2 fresh chats = 6 replies | Both judges put a Kitestring reply 1st and a no-rules reply last. The gap is smaller. |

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

## Where the evidence is thin

**About the size and the setting**

- One real request, two runs per wording, one writer model. A small sample.
- Results on other models, other agents and other kinds of request are unknown until someone replays them.
- The demo is easier than the real case, and the gap there is smaller.

**About the text and the people who ran it**

- The judges ranked the wording before two small fixes. The fixed text was replayed and read, not ranked again.
- The published heading is generic. The tested one quoted the person. The published last line drops a pointer to a reference page that is not part of this repo.
- The judges are models. One shares a vendor with the writer. The other wrote one of the four wordings. The people and models who wrote the rule also ran the check.
- Recognise and Room come from the goal the rule was built for ("recognise my goal in a brief and still be surprised by a better way to reach it"). A rule built for that goal should score well on it.

**About what nobody measured**

- The check judged the briefs. It did not compare the finished work a model produced from them.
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
- [Common questions](faq.md)
