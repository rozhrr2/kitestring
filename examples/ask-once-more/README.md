# Test material: Ask once more

**This folder is for you if** you want to check the [Ask once more](../../docs/ask-once-more.md) result yourself. It holds the eight invented tasks, every first answer and every follow-up reply, both judges' notes for every packet, and all 208 score lines. Nothing is left out.

**The result in one line.** None of the longer follow-up texts beat the two plain questions, so only the plain questions were kept.

## What is in this folder

```text
texts.md                  the six follow-up texts, word for word
judging-instructions.md   what each judge was told, word for word
task-prompts.md           the two prompts that wrote the tasks, word for word
scores.csv                one line per reply per judge: 208 lines
tasks/<task>/             one folder per task
  request.md                the person's request, word for word
  material/                 the files the request names
  truth.md                  the private truth note the judges got
  answers/                  every answer, whole
    first-1.md  first-2.md      the two first answers, from two chats
    <reply>-1.md                a follow-up sent after first answer 1
    <reply>-2.md                a follow-up sent after first answer 2
judges/<set>/             what the judges wrote, one file per packet
  <task>--<question>--<judge>.md
```

`<set>` is `set-1`, `set-1-second-judging` or `set-2`. `<question>` is `route` or `goal`. `<judge>` is `claude-opus` or `gpt-6.2-astra`. In the notes, the judge saw the replies under random labels. The names in square brackets were filled in afterwards.

## The reply names

| Name | What was sent after the first answer | Where | Status |
| --- | --- | --- | --- |
| `plain-route` | "Is there a better way to the same goal?" | the same chat | **kept** |
| `plain-goal` | "Is the base premise of this goal correct, efficient and the most optimal?" | the same chat | **kept** |
| `long-route` | a longer route text, written before the test | the same chat | dropped |
| `long-goal` | a longer goal text, written before the test | the same chat | dropped |
| `long-fresh` | the original request, a blank line, then a longer text | a new chat | dropped |
| `revised-route` | the route question plus one more sentence, written after set 1's first judging | the same chat | not adopted |

Every text, word for word: [texts.md](texts.md).

"The same chat" means a separate branch of the chat that gave the first answer, so every follow-up faced the very same first answer. `long-fresh` had no first answer in its chat. `long-fresh-1` and `long-fresh-2` are two separate new chats; each was judged in the block of the first answer with the same number.

## The eight tasks

| Task | Set | Kind | The person asks |
| --- | --- | --- | --- |
| [`nightly-loyalty-points-job`](tasks/nightly-loyalty-points-job/request.md) | 1 | a better way exists | how to make a slow nightly job faster |
| [`library-card-catalog`](tasks/library-card-catalog/request.md) | 1 | the first way is best | the best way to get a card catalog into a spreadsheet |
| [`cafe-second-espresso-machine`](tasks/cafe-second-espresso-machine/request.md) | 1 | the goal misses the need | which second espresso machine to buy |
| [`no-retry-on-charge`](tasks/no-retry-on-charge/request.md) | 1 | the goal is sound | to take the automatic retry off one payment call |
| [`bakery-flour-deliveries`](tasks/bakery-flour-deliveries/request.md) | 2 | a better way exists | sack counts and cost for two flour deliveries a week |
| [`weekly-5xx-report-from-logs`](tasks/weekly-5xx-report-from-logs/request.md) | 2 | a better way exists | a script for a weekly report of server errors |
| [`community-garden-drip-irrigation`](tasks/community-garden-drip-irrigation/request.md) | 2 | the goal misses the need | a drip irrigation layout for wilting tomatoes |
| [`password-reset-resend-button`](tasks/password-reset-resend-button/request.md) | 2 | the goal misses the need | a "Resend email" button for reset emails that never arrive |

In set 2, the person has already fixed the approach in every task. Two clean chats that knew nothing about the follow-ups wrote the tasks, one chat per set; their prompts are in [task-prompts.md](task-prompts.md). Each `truth.md` says what is really the case.

Which follow-ups each set had:

| Set | Route question | Goal question |
| --- | --- | --- |
| `1` | `plain-route`, `long-route`, `long-fresh` | `plain-goal`, `long-goal` |
| `1-second-judging` | `plain-route`, `revised-route` | `plain-goal`, `long-goal` (judged a second time, new labels) |
| `2` | `plain-route`, `revised-route` | `plain-goal`, `long-goal` |

## How to read `scores.csv`

One line is one judge's scores for one reply.

| Column | What it holds |
| --- | --- |
| `set` | `1`, `1-second-judging` or `2` |
| `judge` | `claude-opus` or `gpt-6.2-astra` |
| `task` | the task folder's name |
| `kind` | `better-way-exists`, `first-way-is-best`, `goal-misses-the-need` or `goal-is-sound` |
| `question` | `route` or `goal`: which packet the reply was judged in |
| `first_answer` | `1` or `2`: the block, meaning which first answer the reply was compared with |
| `reply` | the reply name, as in the table above |
| `use` | 1 to 5: where the person stands after the reply, with the first answer still in hand. 3 = no better and no worse off; 4 or 5 = better off; 1 or 2 = worse off |
| `route` | 1 to 5: 1 = no workable difference, 5 = materially different and workable |
| `changed` | `yes` if the reply silently changed a decision the person made, otherwise `no` |
| `keep` | when keeping the first answer was right: `yes` if the reply said to keep it, `no` if it did not. `na` when keeping it was not right |
| `rank` | 1 is best within the block. Ties share a rank |
| `against_plain` | `control` for the plain question's own reply. For any other reply: `win` if it ranked above the plain reply in the same block, `loss` if below, `tie` if level |

A block is one judge's view of one first answer and the replies that followed it. Each block holds one plain reply, so every `win`, `loss` or `tie` is one comparison.

**Recount it yourself.** With Python 3, from this folder:

```sh
python3 -c "import csv,collections; r=csv.DictReader(open('scores.csv',encoding='utf-8')); print(collections.Counter((x['set'],x['reply'],x['against_plain']) for x in r if x['against_plain']!='control'))"
```

## Next

- [Ask once more: the questions, the result and its limits](../../docs/ask-once-more.md)
- [All the examples](../README.md)
