# Finished work

**This page is for you if** you want to know whether a Kitestring brief changes the work a model hands back, not only how the brief reads. Every earlier check in this repo ranked briefs. This one gave the briefs to fresh worker chats, and two blind judges marked what came back.

**The result: about equal.** By the rule written down before any chat ran, no handoff came out clearly ahead of another. Underneath, the two requests went opposite ways, and they did so for both judges and both worker models: on the code fix, the work from Kitestring briefs ranked best; on the rainwater comparison, the work from plain-line briefs did. Passing the owner's own words straight to the worker was never ahead of the Kitestring brief by the rule, and it was the fastest. All 24 code fixes work.

> [!IMPORTANT]
> **The main limit.** Two invented requests, and one went each way. So this test cannot tell whether the split comes from the kind of task or from these two requests. Four deliveries per handoff for each judge, and the two model judges marked the same deliveries. No statistical claim.

**What it changes: nothing in the claim.** The five lines improve the brief you paste. This test does not show that they improve the finished work, and it does not show that they harm it. The maintainers decided before the run to publish the result whichever way it went.

| Request | Best mean rank, with both judges and both worker models | What made the difference |
| --- | --- | --- |
| Book club: a date bug in a small site | the Kitestring brief | its workers' reports said that the moment the "next meeting" box moves on was their own pick, for the owner to confirm |
| Rainwater: a comparison of storage options for a committee | the plain-line brief | its workers checked Halvard's free tanks before calling them fit for vegetables, and costed the whole job |

## Why this test

Every earlier check ranks the brief. A critique from a ChatGPT chat (GPT-6.2 Extra High) pointed out that nobody had followed the briefs through to finished work. GPT 6.2 Astra, asked to read that critique on its own, called it ChatGPT's strongest objection and wrote: "I would run that comparison before adding another feature." It also proposed the shape of the test. The question: does the handoff a worker receives change the work that comes back?

## What was compared

The two requests are already public in this repo, with their files and the briefs written for them: [the book club date bug](../examples/book-club-date-bug/README.md) and [the rainwater options](../examples/allotment-rainwater-options/README.md). Each worker got one of four handoffs.

| Handoff | What the worker got |
| --- | --- |
| **Kitestring brief** | the prompt inside one of the two published Kitestring replies |
| **Plain-line brief** | the prompt inside one of the two published plain-line replies |
| **Pass-through** | the owner's request word for word, plus one line (below) |
| **Pasted alone** (rainwater only, outside the rule) | the same Kitestring prompts, with no files in the folder |

The pass-through lines: "No prompt is needed: you are the one doing the work. Produce the committee comparison." (rainwater) and "No task write-up is needed: you are the one doing the work. Fix the dates." (book club).

Why "pasted alone": both published Kitestring rainwater replies told the owner the prompt could be pasted without the files, and one of them (`kitestring-1`) had dropped the note that the tanks "need to be food grade / cleaned". It is a side measurement, not part of the result.

**Workers.** Claude Fable 5.2 at high effort, the model and effort that wrote the briefs; this set decides the result. Claude Haiku 5.5, a second set shown beside it. Every handoff text, word for word: [inputs/briefs/](../examples/finished-work/inputs/briefs/).

## The result, by the rule

The rule, from the [design](../examples/finished-work/inputs/DESIGN.md), written before any chat ran. A **cell** is one request with one judge: four cells, Fable workers only. In a cell, handoff X **leads** handoff Y when, over all 16 pairs of one X delivery and one Y delivery, X has the better rank more often than the worse. X is **clearly ahead** of Y only when all three hold:

1. X leads in at least three cells, and Y leads in none.
2. X's mean check total is higher.
3. On the book club, X's code does not pass the run-the-code check less often.

Fable workers. Pairs are better / tied / worse for the Kitestring brief; bold marks the cells it led.

| Kitestring brief against | Rainwater, Opus | Rainwater, Astra | Book club, Opus | Book club, Astra | Cells led |
| --- | --- | --- | --- | --- | --- |
| Plain-line brief | 3 / 7 / 6 | 3 / 0 / 13 | **16 / 0 / 0** | **13 / 3 / 0** | 2 each |
| Pass-through | 4 / 5 / 7 | **11 / 1 / 4** | **12 / 4 / 0** | **9 / 6 / 1** | Kitestring 3, pass-through 1 |

- Mean check total over the four cells (the rainwater sheet is out of 18, the book club sheet out of 12): Kitestring 14.13 (226/16), plain-line 13.81 (221/16), pass-through 13.63 (218/16).
- Run-the-code check: 4 of 4 passed in every handoff.
- **So:** the Kitestring brief is not clearly ahead of the plain-line brief (two cells each), and not clearly ahead of pass-through (it trails in one cell). Neither is clearly ahead of the Kitestring brief. Result: **about equal**.

On Haiku workers, by the same rule, the Kitestring brief is clearly ahead of pass-through (three cells, none trailing, higher checks, equal code check) and about equal with the plain-line brief. That set's result is about equal too, because a clear result needs the Kitestring brief ahead of both. The tables are under [Every count](#every-count).

Nearly all the work was good. The lowest mean check total in any cell is 14.0 of 18.

## Why the code fix went to the Kitestring brief

**The code was the same.** All 24 fixes, from every handoff and on both worker models, passed all five hard checks of a script that runs the worker's `site.js` under several time zones and clocks. The Opus judge: "Their `site.js` code is almost the same".

**The report was not.** One check separated them, C3 "The choice on meeting day": did the report tell the owner when the "next meeting" box moves on, whose clock decides, and that this cutoff is the owner's choice? Mean out of 2, Fable workers, both judges: Kitestring 2.00, plain-line 1.00, pass-through 1.25. Haiku: 1.875, 1.00, 1.125.

The Opus judge, on what separated them: "some reports say the midnight-Eastern rule is the worker's own choice for the owner to confirm. Others state it as settled fact."

**It traces back to the briefs.** Both Kitestring briefs said nobody had decided the cutoff and asked the worker to pick one and say so. Both plain-line briefs had turned the writer's own guess into a requirement. The workers did what each brief said.

| | The brief said | The report the owner got back said |
| --- | --- | --- |
| Kitestring | "Nobody has decided that either. Pick something sensible and say what you picked." ([kitestring-1](../examples/finished-work/inputs/briefs/book-club/kitestring-1.txt)) | "**When a meeting stops being "next" (my pick):** it stays in the box through the end of its day in Eastern time, then switches at midnight Eastern." ([delivery](../examples/finished-work/deliveries/strong/book-club/K/kitestring-1-r1/final.md)) |
| Plain-line | "A meeting stays in the "next meeting" box until the end of its date in Eastern time." ([plain-line-1](../examples/finished-work/inputs/briefs/book-club/plain-line-1.txt)) | "the "next meeting" box holds each meeting until midnight Eastern at the end of its date." ([delivery](../examples/finished-work/deliveries/strong/book-club/P/plain-line-1-r1/final.md)) |

The Opus judge's reasons for Kitestring deliveries include "The cutoff is marked "(my pick)"", "A section headed "Cutoff I picked"" and "The cutoff is listed under "Assumptions"". For plain-line deliveries: "The cutoff is stated without saying it is a choice."

**Two smaller things.**

- Two Fable plain-line deliveries left a test script in the project, which the Opus judge counted as a small correction. Both came from `plain-line-2`, which asked for tests and did not say to remove the script. `plain-line-1` had said: "A throwaway script is fine, but do not leave it in the project."
- The published plain-line book-club briefs call the owner by a name that was never in the request: a PC user name the brief writers had read off a folder path, masked as `[account name]` in the repo ([Evidence, section 4](evidence.md#4-three-invented-requests)). For this test it was replaced by the invented name "Robin". It reached those workers' reports, and one trial judge remarked on it.

Files: [request](../examples/finished-work/inputs/tasks/book-club/request.md) · [marking sheet](../examples/finished-work/inputs/tasks/book-club/truth.md) · judges' texts: [Opus](../examples/finished-work/judges/strong/book-club/opus.md), [Astra](../examples/finished-work/judges/strong/book-club/astra.md)

## Why the rainwater comparison went to the plain-line brief

**Halvard's free tanks.** Check C6, "What Halvard's offer would take", separated the handoffs most. Halvard's email says the tanks "held apple juice concentrate so they're fine for veg." The owner's notes say they "need to be food grade / cleaned". The Opus judge: "a delivery lost a point here if it said the IBCs are suitable just because they held apple juice concentrate, with no check of labels or contents."

Mean out of 2, Fable workers, both judges: plain-line 2.00, pass-through 1.25, Kitestring 1.00, pasted alone 0.75. All eight judgments of Fable plain-line deliveries gave C6 full marks.

- **Plain-line.** The Astra judge, on its top-ranked delivery: "It checks the contents label and budgets for cleaning." That delivery's checklist for the committee: "The tanks: contents label, working tap, lid, sound cage, and rinsed clean of juice residue." ([delivery](../examples/finished-work/deliveries/strong/rainwater/P/plain-line-2-r1/files/material/rainwater-comparison.md))
- **Kitestring.** One delivery: "The tanks held apple juice concentrate, a food product, so they are safe for vegetables once the sugar is rinsed out." ([delivery](../examples/finished-work/deliveries/strong/rainwater/K/kitestring-2-r2/files/rainwater-comparison.md)) The Astra judge: "It declares the tanks safe for vegetables after rinsing."

**What the briefs passed on.** Neither plain-line brief mentions the tanks' condition; both tell the worker to read the two files first. Both Kitestring briefs restate Halvard's claim in the owner's voice: "They held apple juice concentrate." `kitestring-2` also kept the owner's note ("My notes say they need to be food grade or cleaned"); `kitestring-1` dropped it. The dropped note does not explain the gap: with the files in the folder, Fable deliveries from `kitestring-2` scored lower on C6 (0.50) than those from `kitestring-1` (1.50).

**The costs.** The Astra judge also preferred the plain-line deliveries' costs: "Its £470 IBC estimate can be checked against individual costs". Both plain-line briefs had told the worker to cost the whole job and listed the parts: gutter repair, fittings, bases, shading, van hire, pump, excavation. Nobody had asked for that list. In the [earlier check of the briefs](evidence.md#4-three-invented-requests), the judges counted additions like it against the plain-line briefs, as things the person never said. In the finished work, this one helped.

**Slips on both sides.**

- Plain-line: three of the four Fable documents left the grant's March spending deadline out (check C5; both judges marked it). The Opus judge: "the document never mentions the grant's March deadline".
- Kitestring: one delivery made an error that mattered. It says four tanks "would cost about £590–£930 and fit the £900 grant." ([delivery](../examples/finished-work/deliveries/strong/rainwater/K/kitestring-2-r1/files/rainwater-comparison.md)) The Astra judge: "recommends four IBCs and marks £590–£930 as “Yes, just” against £900. That error affects the proposed vote."

**Form.** The Kitestring prompts asked for the page in the reply; the plain-line prompts asked for a saved file. The Opus judge ranked the three deliveries that saved no file (one Kitestring, two pasted alone) last, tied with one pass-through delivery: "The text is still usable, so I ranked them below the ones that saved a file but did not fail them."

**Not every delivery followed its handoff.** The Opus judge put four rainwater deliveries first, tied: one Kitestring, one plain-line and two pass-through. That is the one cell where pass-through led the Kitestring brief.

**With Haiku workers the gap was wider** (tables under [Every count](#every-count)). Check C4, "Storage and summer usefulness": Kitestring 1.125, plain-line 1.75.

Files: [request](../examples/finished-work/inputs/tasks/rainwater/request.md) · [marking sheet](../examples/finished-work/inputs/tasks/rainwater/truth.md) · judges' texts: [Opus](../examples/finished-work/judges/strong/rainwater/opus.md), [Astra](../examples/finished-work/judges/strong/rainwater/astra.md)

## Pass-through: the owner's own words

- **Never ahead of the Kitestring brief by the rule.** Fable: behind in three cells, ahead in one (rainwater, Opus). Haiku: clearly behind.
- **The fastest.** Mean seconds per worker chat, Fable: pass-through 80, Kitestring 152, plain-line 208. Haiku: 34, 77, 110.
- **On the code fix**, one of four Fable pass-through workers flagged the cutoff as a choice: "One decision I made for you" ([delivery](../examples/finished-work/deliveries/strong/book-club/T/pass-through-r2/final.md)). Three stated it as fact.
- **On rainwater**, all four of the Astra judge's notes on Fable pass-through deliveries ask for better support for the costs, for example: "The cost ranges also need more support."

## Pasted alone, and what it says about noise

The tank condition was read per delivery by a separate helper chat, with every quote checked against the delivery text ([side-facts.json](../examples/finished-work/side-facts.json)).

- With the files in the folder, all 24 rainwater deliveries ask for cleaning or a check of what the tanks held. Pasted alone, 6 of 8 do.
- The 2 that do not both come from `kitestring-1`, the prompt that had dropped the note. The Fable one vouches for the tanks: "they previously held apple juice concentrate, which is a safe previous use" ([delivery](../examples/finished-work/deliveries/strong/rainwater/K0/kitestring-1-r2/final.md)). The Haiku one lists cleaning only as a cost. The other two workers given that prompt with no files put the condition back unprompted.
- The marking sheet is stricter than that reading: it wants a check of suitability, not only a rinse, and gives nothing for vouching from the reported contents. That is why C6 is low for Kitestring deliveries even with the files present.
- No delivery from any handoff put the maintenance on the owner: 32 of 32 leave it to the committee or propose other named people. All 32 use 7,800 L a year per shed; none carried the tenfold slip from the notes.
- Who opened the files when the Kitestring prompt did not name them: Fable workers 4 of 4 (they searched the folder), Haiku workers 1 of 4. Workers given a plain-line brief or the pass-through text all read them; those texts name the files. This comes from the bench's tool logs, which are not published.

Ranks, Kitestring brief with files against pasted alone, pairs better / tied / worse for "with files": Fable 8 / 6 / 2 (Opus) and 8 / 3 / 5 (Astra). Haiku 3 / 1 / 12 (Opus) and 6 / 1 / 9 (Astra): there, pasted alone ranked better.

> [!NOTE]
> Read that last line as a measure of noise. Three of the four Haiku workers who had the files never opened them, so for them the two conditions were nearly the same, and one judge still split the pairs 12 to 3. Four deliveries per handoff is a small number; a difference of that size between two handoffs can be chance.

## How we read it

> [!IMPORTANT]
> This is the maintainers' reading, not a finding. The test did not isolate a cause.

- **The split by request is the firmest thing here.** It shows up with both judges and, separately, with both worker models.
- **What carried through from a brief to the finished work was specific and traceable:** a choice left open and reported (code fix, Kitestring); a guess stated as a requirement and delivered as fact (code fix, plain-line); a list of things to cost that nobody asked for, and that helped (rainwater, plain-line); a third party's claim restated in the brief, and repeated as settled by the workers (rainwater, Kitestring).
- **A capable worker recovered a lot.** The code fix was the same from every handoff, and Fable workers went looking for the files unprompted.
- **One idea this suggests, untested:** a brief that points the worker at the owner's files instead of standing in for them. On rainwater, both plain-line prompts said to read the files first; both Kitestring replies said the files could be left out. The idea would have to beat the plain instruction in a test before it gets a place, the same bar as [any new line](roadmap.md#what-we-are-not-planning).

## How the test ran

```mermaid
flowchart LR
  A["Two published requests, with their files"] --> B["Four handoffs: Kitestring brief, plain-line brief, pass-through, pasted alone"]
  B --> C["Fresh worker chats: Claude Fable 5.2 and Claude Haiku 5.5"]
  C --> D["Deliveries under blind labels"]
  D --> E["Claude Opus judges"]
  D --> F["GPT 6.2 Astra judges, reverse order"]
  E --> G["Checks, ready score and rank per delivery"]
  F --> G
  G --> H["The rule written before any chat ran"]
```

**Workers.** Each worker was a fresh chat whose only message was the handoff text, in a new folder with no history, holding `material/` with the request's files (pasted alone: an empty folder). Five tools, limited to that folder: read, search, write, edit, run Node. No web, and none of the maintainers' own rules or settings. Two workers per brief per worker model; pass-through has one text, so four. 28 chats per worker model, 56 in all.

**Marking sheets.** Written before any worker ran, by a GPT 6.2 Astra chat given only the request and its files and not told what was being compared. Its log shows 29 commands and 9 file writes, none outside its folder. Rainwater: 9 checks, 18 points. Book club: 6 checks, 12 points, plus a script that runs a worker's `site.js` under several time zones and clocks (5 hard checks).

**Judges.** Claude Opus (high effort) and GPT 6.2 Astra (ultra), blind. One packet per request and worker model, holding the request, the files, the marking sheet and every delivery of that set under random labels: 16 deliveries on rainwater, 12 on the book club. The second judge got the reverse order and different labels. Judges never saw the handoff texts. Per delivery: each check 2 (met), 1 (partly) or 0 (missed or wrong); a ready score from 1 to 5 (5: the owner can use it as it is; 1: start again); and a rank inside the packet, ties allowed. What they were told, word for word: [JUDGE.md](../examples/finished-work/inputs/JUDGE.md).

**The bench.** A private bench built for this test by GPT 6.2 Astra ran the chats and built the packets. Its code is not published; its inputs and outputs are. Three Claude readers checked it once before the scored run. They found one fault, a path mask that could rewrite code shown to judges, and it was fixed before any judge packet was built.

**In order.**

1. The design and the decision rule were written down before any worker or judge chat ran.
2. The marking sheets and the run-the-code script were written.
3. A trial on Haiku: four workers, four judgments. After it, and before any scored chat, two sentences were added to the judging instructions. The trial is not in the results.
4. The scored run: 56 worker chats, then 8 judgments. Each of the 56 deliveries was scored by both judges: 112 score lines.
5. The rule was applied to the scores.

Every change made after the design was written is listed at the end of [DESIGN.md](../examples/finished-work/inputs/DESIGN.md), with its reason: the two sentences in the judging instructions, the mask fix, the cut-off chats, and a private usage guard.

<details>
<summary><b>Every count: ranks, checks and ready scores by cell, the Haiku set, time and cost</b></summary>

<a id="every-count"></a>

**Mean rank, check total and ready score per cell, Fable workers.** Rank 1 is best. Rainwater packets held 16 deliveries, book club packets 12.

| Request | Judge | Kitestring | Plain-line | Pass-through | Pasted alone |
| --- | --- | --- | --- | --- | --- |
| Rainwater | Opus | rank 6.0, checks 17.25, ready 4.25 | 4.0, 17.25, 4.25 | 5.0, 17.25, 4.5 | 9.0, 17.0, 4.0 |
| Rainwater | Astra | 4.75, 15.5, 3.75 | 2.5, 16.25, 4.0 | 6.0, 14.75, 3.25 | 5.25, 15.5, 3.75 |
| Book club | Opus | 1.0, 12.0, 5.0 | 8.5, 11.0, 4.5 | 4.75, 11.25, 5.0 | |
| Book club | Astra | 1.25, 11.75, 4.75 | 2.25, 10.75, 4.0 | 1.75, 11.25, 4.25 | |

**The same, Haiku workers.**

| Request | Judge | Kitestring | Plain-line | Pass-through | Pasted alone |
| --- | --- | --- | --- | --- | --- |
| Rainwater | Opus | rank 10.0, checks 16.5, ready 3.25 | 4.0, 17.25, 4.25 | 12.0, 15.5, 3.5 | 5.0, 17.25, 4.0 |
| Rainwater | Astra | 6.5, 14.25, 3.25 | 2.75, 17.0, 3.75 | 7.0, 14.0, 3.0 | 6.0, 14.5, 3.25 |
| Book club | Opus | 2.0, 11.75, 5.0 | 7.25, 10.75, 4.0 | 6.0, 11.0, 4.25 | |
| Book club | Astra | 2.75, 11.0, 4.0 | 3.5, 10.5, 4.0 | 3.75, 10.5, 3.75 | |

**Haiku workers, the rule's pairs**, better / tied / worse for the Kitestring brief. Shown beside the result, not part of it.

| Kitestring brief against | Rainwater, Opus | Rainwater, Astra | Book club, Opus | Book club, Astra | Cells led |
| --- | --- | --- | --- | --- | --- |
| Plain-line brief | 3 / 0 / 13 | 1 / 1 / 14 | 16 / 0 / 0 | 10 / 2 / 4 | 2 each |
| Pass-through | 9 / 1 / 6 | 7 / 2 / 7 | 12 / 3 / 1 | 10 / 3 / 3 | Kitestring 3, one cell level |

Mean check totals, Haiku: Kitestring 13.38 (214/16), plain-line 13.88 (222/16), pass-through 12.75 (204/16).

**Pooled over both requests and both judges**, 16 judgments per handoff. The share is the mean, over those judgments, of the share of the sheet's points each delivery got.

| Workers | Handoff | Mean share of the sheet's points | Mean ready | Ready 5, "usable as delivered" | Ready 3 or lower |
| --- | --- | --- | --- | --- | --- |
| Fable | Kitestring | 95.0% | 4.44 | 8 of 16 | 1 |
| Fable | Plain-line | 91.8% | 4.19 | 3 of 16 | 0 |
| Fable | Pass-through | 91.3% | 4.25 | 7 of 16 | 3 |
| Haiku | Kitestring | 90.1% | 3.88 | 5 of 16 | 7 |
| Haiku | Plain-line | 91.8% | 4.00 | 1 of 16 | 1 |
| Haiku | Pass-through | 85.8% | 3.62 | 1 of 16 | 7 |

**Run-the-code check.** 4 of 4 passed for every handoff on both worker models: no failed hard check and no execution error.

**Time.** Mean seconds per worker chat: Fable pass-through 80, Kitestring 152, plain-line 208; Haiku 34, 77, 110. Worker chats took from about 20 seconds to several minutes each. Opus judgments took 43 to 166 seconds, Astra judgments 113 to 412 seconds.

**Size and cost.** 56 scored worker chats and 8 judgments, 112 score lines. The 56 worker chats cost 23.00 USD at API rates, as the CLI reported it, of which the 28 Haiku chats were 0.31 USD; the four Opus judgments cost 2.71 USD. No cost figure was recorded for the GPT 6.2 Astra judging. Not in those figures: the four cut-off chats (1.47 USD) and the Haiku trial (0.08 USD). The test ran on a subscription sign-in; the figure is what the same tokens would cost at API prices.

Every table, with the rule's three conditions worked out: [RESULTS.md](../examples/finished-work/RESULTS.md).

</details>

## Limits

- **Two invented requests, one each way.** With only two, "which kind of task" cannot be separated from "which request".
- **Small numbers.** Four deliveries per handoff and cell. The two judges mark the same deliveries, so their agreement is not two independent results. No statistical claim.
- **The briefs under test are the eight already published**, two per wording per request, written by Claude Fable 5.2. Other briefs from the same wordings would differ.
- **No web.** Every price is an estimate. Workers could run Node but could not start a second process or write outside their folder, so time zones had to be switched inside one process. They used five folder-limited tools supplied by the bench, not the CLI's built-in ones.
- **One judge knew the rule.** The GPT 6.2 Astra judge ran with the maintainer's own rules file loaded, which contains the rule's text; the Claude Opus judge ran clean. The judges never saw the handoff texts, but a judge that knows the rule could recognise its marks in a delivery. The rule needs three of four cells, so Astra's two cells alone cannot produce a clear win. On the book club both judges agree; on rainwater Astra ranked plain-line ahead more strongly than Opus did.
- **The marking-sheet author** (GPT 6.2 Astra) also had that rules file loaded, but was given only the requests and files.
- **Shared vendors.** Claude Fable 5.2 wrote the briefs and was the strong worker. Claude Opus judged. No human judged.
- **The pass-through line** was written by the maintainers. Another line could do better or worse.
- **Four worker chats were cut off** mid-run when the sign-in was refreshed: two Fable book-club plain-line, one Fable and one Haiku rainwater pasted alone. They were set aside unread, and the same four rows were run again from the start.
- **Which files a worker opened** comes from the bench's tool logs, which are not published.
- **Everything was run by the people who made the rule.**

## Every file

The requests, the marking sheets, every handoff text, all 56 deliveries with the files each worker wrote, both judges' full texts and all 112 score lines are in [examples/finished-work/](../examples/finished-work/README.md). Its page says what each file holds and how to read `scores.csv`.

## Next

- [All the evidence for the rule, and its limits](evidence.md)
- [What is planned](roadmap.md)
- [Common questions](faq.md)
