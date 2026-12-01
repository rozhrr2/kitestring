# Test material: Finished work

**This folder is for you if** you want to check the [Finished work](../../docs/finished-work.md) result yourself. It holds the two requests with their files and marking sheets, every handoff text, all 56 deliveries with the files each worker wrote, both judges' full texts for every packet, all 112 score lines, and the decision worked out from them.

**The result in one line.** About equal by the rule written before any chat ran: the work from Kitestring briefs ranked best on the code fix, the work from plain-line briefs on the rainwater comparison.

The bench that ran the chats is private, built for this test by GPT 6.2 Astra. Its code is not published; its inputs and outputs are here.

## What is in this folder

```text
RESULTS.md                the decision, its three conditions, every table, time and CLI-reported cost
decision.json             the same decision, with exact counts
scores.csv                one line per delivery per judge: 112 lines
side-facts.json           a helper's reading of the tank condition and maintenance in the 32 rainwater deliveries
inputs/
  DESIGN.md                 the design and decision rule, written before any chat ran, with the change log
  JUDGE.md                  what each judge was told, word for word
  models.json               the worker and judge models, with effort
  briefs/<request>/         the handoff texts, one file each
  tasks/<request>/
    request.md                the owner's request, word for word
    material/                 the files the request names
    truth.md                  the marking sheet
    check/check.mjs           book club only: the script that runs a worker's site.js
deliveries/<worker>/<request>/<handoff>/<brief>-r<n>/
  final.md                  the worker's final message
  files/                    every file it added or changed
  diff.txt                  its changes against material/, deletions included
  receipt.json              seconds, CLI-reported cost, files changed, tool calls, refused tool calls
  check.json                book club only: the run-the-code results
judges/<worker>/<request>/<judge>.md   each judge's full final text, with its blind labels
```

## The names

| Part of the path | Values | Meaning |
| --- | --- | --- |
| `<worker>` | `strong`, `small` | Claude Fable 5.2 at high effort (decides the result); Claude Haiku 5.5 (shown beside it) |
| `<request>` | `rainwater`, `book-club` | the [rainwater options](../allotment-rainwater-options/README.md) and the [book club date bug](../book-club-date-bug/README.md) |
| `<handoff>` | `K` | Kitestring brief: the prompt inside a published Kitestring reply |
| | `P` | plain-line brief: the prompt inside a published plain-line reply |
| | `T` | pass-through: the owner's request word for word, plus one line |
| | `K0` | pasted alone (rainwater only, outside the rule): the Kitestring prompt with no files in the folder |
| `<brief>` | `kitestring-1`, `kitestring-2`, `plain-line-1`, `plain-line-2`, `pass-through` | which handoff text, as in `inputs/briefs/` |
| `r<n>` | `r1`, `r2` (`r1` to `r4` for pass-through) | which worker chat. Each brief had two workers per model; pass-through has one text, so four |
| `<judge>` | `opus`, `astra` | Claude Opus (high effort), GPT 6.2 Astra (ultra) |

A brief is the text inside the first code fence of the published reply in the request's `replies/` folder. In the book-club briefs, `{WORKDIR}` marks where the worker's own folder was filled in. The published plain-line book-club replies have `[account name]` where the writers had used a PC user name as the owner's name; for this test it became the invented name "Robin", and nothing else in a brief was changed.

## How to read `scores.csv`

One line is one judge's scores for one delivery.

| Column | What it holds |
| --- | --- |
| `delivery` | the delivery's folder under `deliveries/` |
| `model` | `strong` or `small` |
| `request` | `rainwater` or `book-club` |
| `arm` | the handoff: `K`, `P`, `T` or `K0` |
| `brief` | the handoff text |
| `rep` | the worker number, the `n` in `r<n>` |
| `judge` | `opus` or `astra` |
| `label` | the blind label this judge saw. Search for it in the judge's text under `judges/` |
| `rank` | 1 is best inside the packet. Ties share a rank. Rainwater packets hold 16 deliveries, book club packets 12 |
| `ready` | 1 to 5. 5: the owner can use it as it is; 1: start again |
| `total` | the sum of the check scores |
| `C1` to `C9` | each check of the marking sheet: 2 met, 1 partly, 0 missed or wrong. The book club sheet has six checks, so `C7` to `C9` are empty there |

**Recount it yourself.** With Python 3, from this folder, the check totals per worker model and handoff:

```sh
python3 -c "import csv,collections as c; t=c.defaultdict(list); [t[(x['model'],x['arm'])].append(int(x['total'])) for x in csv.DictReader(open('scores.csv',encoding='utf-8'))]; print({k:(sum(v),len(v)) for k,v in sorted(t.items())})"
```

For the strong workers this prints 226 for `K`, 221 for `P` and 218 for `T`, each over 16 lines: the mean check totals the rule uses.

## The other files

- **`check.json`** (book club): `hard` holds the five hard checks, H1 to H5, each with `pass` and what was rendered. A pass needs all five and no execution error, which goes in `error`. `observed` holds notes that carry no grade.
- **`receipt.json`**: time and cost come from the chat's own receipt. A missing cost is unknown, not zero.
- **`diff.txt`**: apply the listed changes to `material/` to rebuild the worker's folder. Pasted-alone workers began with an empty folder.
- **`side-facts.json`**: one entry per rainwater delivery, with its folder, the worker model, handoff, brief and worker number, a one-word reading of the tank condition (`tank_condition`: `stated`, `weak` or `vouched`), the quote it rests on, a reading of who does the maintenance with its quote, and the per-shed figure the delivery uses. A helper chat (Claude Sonnet) read each delivery under a blind label; every quote was then matched against the delivery text by script.

> [!NOTE]
> The story page counts something simpler than `tank_condition`: does a delivery ask for cleaning or a check of what the tanks held at all. Three deliveries with the files carry `weak` or `vouched` and still do, elsewhere in the text: `strong/rainwater/K/kitestring-2-r1` ("Rinse them soon"), `strong/rainwater/T/pass-through-r4` ("They need a thorough rinse") and `strong/rainwater/P/plain-line-2-r2` (a check that "their labels show apple juice concentrate"). The two pasted-alone deliveries that do not ask are `strong/rainwater/K0/kitestring-1-r2` (its maintenance list has an annual rinse, nothing before first use) and `small/rainwater/K0/kitestring-1-r1` (cleaning only as a cost).

**Leftover scripts.** Some workers left a check script in their folder; it is under `files/` like any other file they wrote. Among the strong book-club deliveries, the two that did are both from `plain-line-2`.

**Masks.** Account names and machine paths are masked in public text and filenames. Public text is UTF-8.

## Next

- [Finished work: the result, why, and its limits](../../docs/finished-work.md)
- [All the evidence for the rule](../../docs/evidence.md)
- [All the examples](../README.md)
