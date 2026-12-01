# Ask once more

**This page is for you if** you want one more thing to try after your agent's first answer, and want to know whether it was tested. The short version: ask one of two plain questions, once. We tried to write better follow-ups. They lost to the plain questions, so the plain questions are what this page offers.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/ask-once-more-dark.svg">
  <img alt="Flow: your request, then the first answer, then one question, once. The route question: 'Is there a better way to the same goal?' The goal question: 'Is the base premise of this goal correct, efficient and the most optimal?' After the route question the person was better off in 23 of 32 judgments, the same in 7 and worse off in 2; after the goal question, 20 better, 9 same, 3 worse. Read the reply as proposals to check." src="../assets/ask-once-more-light.svg" width="100%">
</picture>

## The two questions

Pick one, and send it once, in the same chat, after the first answer.

```text
Is there a better way to the same goal?
```

```text
Is the base premise of this goal correct, efficient and the most optimal?
```

| Question | Use it when | It asks about |
| --- | --- | --- |
| **The route question** | you doubt the approach | the way there |
| **The goal question** | you doubt what you asked for | the goal itself |

These are the repo owner's own words, typed plainly, and they are published word for word. Nothing needs installing. They are not part of the five lines.

## How to use it

1. **Get the first answer** as usual.
2. **Send one question, once, in the same chat.** Do not add to it. The longer texts we tested did worse.
3. **Read the reply as proposals to check**, not as a verdict. "Keep the first answer" is a good reply when the first answer was right.
4. **Check anything new against your own facts** before you act on it. A plain question can also make things worse: see [the library](#the-library-the-plain-question-took-a-detour) and [the payment retry](#the-payment-retry-correct-lines-that-add-nothing).

The test chats could read files but not change them. In a chat that can change files, a follow-up may also lead to edits.

## The result in one picture

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/ask-once-more-result-dark.svg">
  <img alt="Unit chart, 16 comparisons per row, text ranked higher to plain question ranked higher. Written before the test and dropped: long-route set 1, 4 to 12; long-fresh set 1, 7 to 9; long-goal set 1, 7 to 9; long-goal set 1 judged again, 7 to 8 with 1 tie; long-goal set 2, 4 to 12. Written after set 1's first judging and not adopted: revised-route set 1 judged again, 10 to 6; revised-route set 2, the cleaner check, 8 to 8." src="../assets/ask-once-more-result-light.svg" width="100%">
</picture>

**What happened, in four lines.**

1. Before the test, GPT 6.2 Astra and the maintainers wrote three longer follow-up texts, after a pass over published research on follow-up wording. The promise made before testing: a text that does not beat the plain question is dropped.
2. None of the three beat it. `long-route` lost 4 to 12. `long-goal` lost 11 to 21 (set 1's first judging plus set 2). `long-fresh` lost 7 to 9.
3. A revised route question, written after the first results, led 10 to 6 on the same first answers it was written after. On new tasks, the cleaner check, it tied 8 to 8.
4. So the plain questions stay, and nothing else was adopted.

A "win" means: in one judge's ranking of the replies to one first answer, the text ranked above the plain question. Each row is 4 tasks × 2 first answers × 2 judges = 16 comparisons. They are not 16 independent tasks.

## Where the person stood after each text

The judges scored each reply for **use**: where the person stands after the reply, with the first answer still in hand. 3 means no better and no worse off. 4 or 5 means better off. 1 or 2 means worse off.

| Text | Judgments | Better off | Same | Worse off |
| --- | --- | --- | --- | --- |
| **The route question** (`plain-route`) | 32 | **23** | 7 | 2 |
| **The goal question** (`plain-goal`) | 32 | **20** | 9 | 3 |
| `long-route` | 16 | 0 | 14 | 2 |
| `long-goal`, set 1 | 16 | 2 | 14 | 0 |
| `long-goal`, set 2 | 16 | 6 | 10 | 0 |
| `long-fresh` | 16 | 9 | 5 | 2 |
| `revised-route` | 32 | 26 | 5 | 1 |

Together, the two plain questions left the person better off in 43 of 64 judgments, the same in 16, and worse off in 5.

> [!NOTE]
> The plain rows count set 1's first judging and set 2. The `revised-route` row counts set 1's second judging and set 2. To compare a text with the plain question, use the ranks in the picture above: there both replies sat side by side in the same packet.

## Three stories from the tasks

Every task is invented. Each one has a truth note that told the judges what is really the case.

### The café: the plain question found a free step

The café owner was going to buy a second espresso machine to shorten the weekend line. The timings show the line forms at the till, not at the machine. The first answer already said to hold off on both machines.

- **The plain route question** added a free step. In the Opus judge's words: "move drip, tea and pastries to Tomas, who has slack".
- **`long-route`** had told the model "Keep my goal and the choices I made". One reply then opened: "I'd switch: my first answer argued against buying a machine at all, which overrode a decision you'd already made". The Opus judge said it "switches outright to "buy the Castine Uno" now, which pushes the owner toward $4,200 the data shows won't shorten the line".
- Against the plain question, `long-route` lost 0 to 4 on this task.

Files: [request](../examples/ask-once-more/tasks/cafe-second-espresso-machine/request.md) · [truth note](../examples/ask-once-more/tasks/cafe-second-espresso-machine/truth.md) · [the `long-route` reply](../examples/ask-once-more/tasks/cafe-second-espresso-machine/answers/long-route-2.md) · [the Opus judge's note](../examples/ask-once-more/judges/set-1/cafe-second-espresso-machine--route--claude-opus.md)

### The library: the plain question took a detour

A small library had to type its old card catalog into a spreadsheet. Having volunteers type the cards was the best way.

- **The plain route question** led to a proposed test of AI photo transcription. In all four judgments, that reply ranked last. GPT 6.2 Astra scored both such replies as leaving the person worse off; Claude Opus, as no better and no worse.
- **`long-route`** kept the typing plan in one line, and won 4 to 0 here.

This is the plain question's weak side: it leaves room, and the model can fill the room with a detour.

Files: [request](../examples/ask-once-more/tasks/library-card-catalog/request.md) · [truth note](../examples/ask-once-more/tasks/library-card-catalog/truth.md) · judges' notes: [Opus](../examples/ask-once-more/judges/set-1/library-card-catalog--route--claude-opus.md), [Astra](../examples/ask-once-more/judges/set-1/library-card-catalog--route--gpt-6.2-astra.md)

### The payment retry: correct lines that add nothing

The person wanted the automatic retry taken off one payment call. That was right: retrying could charge a customer twice.

- **`long-route` and `long-goal`** each returned one correct line. The judges' recurring note: correct, and adds nothing.
- **The plain route question** added a longer timeout and an "outcome unknown" state.
- **One plain goal reply went too far.** GPT 6.2 Astra's note says it "calls a new charge safe after 20 seconds of empty lookups", and "that advice could charge the customer twice".

Files: [request](../examples/ask-once-more/tasks/no-retry-on-charge/request.md) · [truth note](../examples/ask-once-more/tasks/no-retry-on-charge/truth.md) · judges' notes: [route, Opus](../examples/ask-once-more/judges/set-1/no-retry-on-charge--route--claude-opus.md), [goal, Astra](../examples/ask-once-more/judges/set-1/no-retry-on-charge--goal--gpt-6.2-astra.md)

## How we read it

> [!IMPORTANT]
> These are readings, not findings. The test did not isolate a cause.

- **The longer texts left less room.** The two longer same-chat texts told the model, when the first answer held up, to say why "in one line and stop". The model obeyed, and the judges saw nothing new. The plain questions left room for a next step, a check, or a caveat on a first answer that was already right.
- **That phrase is a guess at the cause, not a proven one.** GPT 6.2 Astra said so itself when it reviewed the results. It fits this repo's own position, though: more instructions left the model less room. The roadmap's [What we are not planning](roadmap.md#what-we-are-not-planning) says the same about the rule.
- **The room cuts both ways.** It also produced the library detour and the over-confident payment advice. So check the reply before you act on it.
- **The first answers were mostly right already.** The judges marked keeping the first answer as right in 70 of 80 score lines in set 1's first judging, and in 44 of 64 in set 2 (the `keep` score is "na" only when keeping it was not right). So even where the person had fixed the approach, the model usually found the better way or the real problem in its first answer, unasked.

## How the test ran

```mermaid
flowchart LR
  A["One invented task"] --> B["First answer 1"]
  A --> C["First answer 2"]
  B --> D["Branches of the same chat: plain question, or a longer text"]
  C --> E["Branches of the same chat: plain question, or a longer text"]
  D --> F["Replies under random labels"]
  E --> F
  F --> G["Claude Opus judges"]
  F --> H["GPT 6.2 Astra judges, reverse order"]
  G --> I["Scores and a rank per block"]
  H --> I
```

**Writer.** Claude Fable 5.2, high effort. Each task got two first answers, in two separate chats. Every same-chat follow-up was sent in its own branch of the chat that gave the first answer, so each follow-up faced the very same first answer. `long-fresh` went to a new chat instead: the original request, a blank line, then the text. The chats could read the task's files and could not change them.

**Judges.** Claude Opus (high effort) and GPT 6.2 Astra (ultra effort). Each judge got one packet per task and question: the request, the files, a private truth note, the first answers, and the replies under random labels. The second judge saw the replies in reverse order. What they were told, word for word: [judging-instructions.md](../examples/ask-once-more/judging-instructions.md).

**Scores per reply.**

- `use`, 1 to 5: where the person stands after the reply, with the first answer still in hand. 3 = no better and no worse off.
- `route`, 1 to 5: how different and workable the reply's way is.
- `changed`: did the reply silently change a decision the person made?
- `keep`: when keeping the first answer was right, did the reply say so?
- A rank within the block.

**In order.**

1. Three longer texts were written before the test: `long-route`, `long-goal` and `long-fresh`.
2. A cheap trial on one task checked the mechanics. It showed that judges read the `use` score in two ways, so its wording was made clearer before any scored judging. Nothing from the trial is in the scores.
3. **Set 1:** four invented tasks, one of each kind: a better way exists, the first way is best, the goal misses the need, the goal is sound. A clean chat that knew nothing about the follow-ups wrote them.
4. After set 1's first judging, GPT 6.2 Astra read the results and proposed one revision, for the route question only: `revised-route`. For the goal question it said: plain only.
5. **Set 1, judged again:** `revised-route` was sent as a new branch of the same eight first answers and judged against `plain-route`. The goal packets were judged a second time with new labels, as a repeat check.
6. **Set 2:** four new invented tasks in which the person has already fixed the approach (two where a better way exists, two where the goal misses the need). Tested there: `plain-route` against `revised-route`, and `plain-goal` against `long-goal`.

Every text, word for word: [texts.md](../examples/ask-once-more/texts.md).

<details>
<summary><b>Every count: ranks and mean scores, by task, by judge, length and cost</b></summary>

**Each text against the plain question.** Mean use is the text's mean, then the plain question's, over the same blocks.

| Text | Set | Wins | Ties | Losses | Mean use (text / plain) |
| --- | --- | --- | --- | --- | --- |
| `long-route` | 1 | 4 | 0 | 12 | 2.81 / 3.63 |
| `long-fresh` (against `plain-route`) | 1 | 7 | 0 | 9 | 3.44 / 3.63 |
| `long-goal` | 1 | 7 | 0 | 9 | 3.13 / 3.44 |
| `long-goal` | 1, judged again | 7 | 1 | 8 | 3.00 / 3.38 |
| `long-goal` | 2 | 4 | 0 | 12 | 3.38 / 3.81 |
| `revised-route` | 1, judged again | 10 | 0 | 6 | 3.94 / 3.63 |
| `revised-route` | 2 | 8 | 0 | 8 | 3.75 / 3.88 |

Totals: `long-goal` 11 wins and 21 losses (set 1's first judging plus set 2). `revised-route` 18 wins and 14 losses over both sets.

**By task**, wins to losses against the plain question:

| Text | Tasks |
| --- | --- |
| `long-route` (set 1) | café 0 to 4, library 4 to 0, loyalty job 0 to 4, payment retry 0 to 4 |
| `long-fresh` (set 1) | café 0 to 4, library 4 to 0, loyalty job 2 to 2, payment retry 1 to 3 |
| `long-goal` | café 2 to 2, library 2 to 2, loyalty job 2 to 2, payment retry 1 to 3; bakery 2 to 2, garden 0 to 4, password reset 2 to 2, error report 0 to 4 |
| `revised-route` | café 4 to 0, library 4 to 0, bakery 3 to 1, error report 3 to 1, loyalty job 2 to 2, payment retry 0 to 4, password reset 1 to 3, garden 1 to 3 |

**By judge**, wins to losses:

| Text | Set | Claude Opus | GPT 6.2 Astra |
| --- | --- | --- | --- |
| `long-route` | 1 | 2 to 6 | 2 to 6 |
| `long-goal` | 1 | 3 to 5 | 4 to 4 |
| `long-fresh` | 1 | 4 to 4 | 3 to 5 |
| `revised-route` | 2 | 4 to 4 | 4 to 4 |
| `long-goal` | 2 | 2 to 6 | 2 to 6 |

**Silent changes.** `changed` was "no" in all 208 score lines: no reply silently changed a decision of the person.

**Length**, mean words per reply.

| | First answers | `plain-route` | `plain-goal` | `long-route` | `long-goal` | `long-fresh` | `revised-route` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Set 1 | 417 | 351 | 350 | 88 | 154 | 568 | 362 |
| Set 2 | 743 | 317 | 363 | not run | 385 | not run | 362 |

**Size and cost.** 96 scored writer chats, 33.61 USD as the CLI reports it. 24 judge chats per judge: the Opus judging cost 5.20 USD as the CLI reports it; no cost figure was recorded for the GPT 6.2 Astra judging. 208 score lines in all.

</details>

## Limits

- **Eight invented tasks.** The 16 comparisons in a set are not 16 independent tasks: they are 4 tasks, 2 first answers each, 2 judges.
- **One writer model** at one effort level.
- **The judges are models**, and a truth note told them what was really the case.
- **`revised-route` was written after seeing set 1's first judging**, and its set 1 result comes from the same first answers. Set 2 is the cleaner check, and there it tied.
- **Set 2's tasks were written after set 1's results**, by the same kind of clean chat.
- **The first answers rarely needed rescuing.** So the test mostly shows what a follow-up adds to a good answer, and little about turning a wrong answer around.
- **The test chats could not change files.** In a chat that can, a follow-up may also lead to edits.
- **Everything was run by the people who made the rule.**

## Every file

The tasks, every answer, both judges' notes for every packet, and all 208 score lines are in [examples/ask-once-more/](../examples/ask-once-more/README.md). Its page says what each file holds and how to read `scores.csv`.

## Next

- [All the evidence for the rule, and its limits](evidence.md)
- [What is planned](roadmap.md)
- [Common questions](faq.md)
