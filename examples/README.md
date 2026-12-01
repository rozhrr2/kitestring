# Examples

**This folder is for you if** you want to read the replies yourself instead of taking a summary on trust. Each example is an invented request with every file in the repo: the request, its material, every whole reply, and what the judges said.

## The four examples

| Example | Kind of request | Setups compared | Replies | Result in a line |
| --- | --- | --- | --- | --- |
| [The plant shop newsletter](plant-shop-newsletter/README.md) | "prompt engineer this": plan a weekly newsletter | Kitestring, the plain line, no rules file | 6 | Both judges put a Kitestring reply first and a no-rules reply last. The gap is smaller than in the real check. |
| [The book club date bug](book-club-date-bug/README.md) | software: a task for a subagent | Kitestring, the plain line | 4 | Both judges ranked both Kitestring replies above both plain-line replies. |
| [Rainwater options for an allotment](allotment-rainwater-options/README.md) | research: "prompt engineer this" | Kitestring, the plain line | 4 | Both judges ranked both Kitestring replies above both plain-line replies. |
| [The plant sale totals](plant-sale-totals/README.md) | data, the plain case: a prompt to paste into another chat | Kitestring, the plain line | 4 | Both judges ranked both Kitestring replies above both plain-line replies. |

The plain line is "Give the model the goal and let it choose the approach." Kitestring is the published rule, [`rule/kitestring.md`](../rule/kitestring.md), alone in the file.

What the results add up to, and where they are thin: [Evidence](../docs/evidence.md).

## Ask once more: the follow-up test

A separate test, not of the rule: what to ask after a first answer. Two plain follow-up questions against longer, engineered texts, on eight invented tasks, with every answer, both judges' notes and all 208 score lines.

| Folder | What it tests | Replies scored | Result in a line |
| --- | --- | --- | --- |
| [Ask once more](ask-once-more/README.md) | two plain questions against four longer texts, as the second turn of a chat | 208 score lines | No longer text beat the plain questions, so only the plain questions were kept. |

The result and its limits: [Ask once more](../docs/ask-once-more.md).

## Finished work: the follow-through test

A test of what comes back, not of the brief. Workers did the book club and rainwater jobs from the published briefs and from the owner's own words, and two blind judges marked the finished work.

| Folder | What it tests | Deliveries scored | Result in a line |
| --- | --- | --- | --- |
| [Finished work](finished-work/README.md) | the published Kitestring and plain-line briefs, and the request passed straight through, as handoffs to worker chats | 56 deliveries, 112 score lines | About equal by the rule written beforehand: Kitestring briefs led on the code fix, plain-line briefs on the rainwater comparison. |

The result and its limits: [Finished work](../docs/finished-work.md).

## How the three new requests came to be

The plant shop came first, with an extra setup added by hand; [its page](plant-shop-newsletter/README.md) says how. The other three were made later, the way a visitor would make them.

```mermaid
flowchart LR
  A["A chat that never saw the rule writes 3 requests"] --> B["Replay kit, default settings"]
  B --> C["Kitestring: 2 fresh chats"]
  B --> D["Plain line: 2 fresh chats"]
  C --> E["4 replies per request, labels hidden"]
  D --> E
  E --> F["Claude Opus judges"]
  E --> G["GPT 6.2 Astra judges, in the opposite order"]
```

### 1. Who wrote the requests

One Claude Opus chat, in an empty folder with no rules file, so it had never seen the rule. It was asked for three kinds of request (software, research, data), for requests "true to life rather than tidy", and for the third to be "the plain case: a clear request with clean material, where little can go wrong". The requests and files are used exactly as that chat wrote them.

<details>
<summary>The request author's prompt, word for word</summary>

```text
I am putting together a small public set of test requests for coding assistants. Each one is something a real person would type to their assistant when they want it to write a prompt (a "brief") for another AI model to do a job: a task for a subagent, or a prompt they will paste into another chat. The assistant's job in the test is only to write that prompt, not to do the job itself.

Please invent three such requests, of three different kinds:

1. a software task in a small existing project,
2. a research-and-compare task,
3. a data task on a small spreadsheet.

For each one I need:

- the person's request as they would really type it: casual, two to five sentences, lower case is fine, naming the attached files by path (`material/<file>`);
- two or three small attached files that such a person would really have lying around: their own notes, a message from someone else, a small code or data file. Each under about 40 lines.

Make them true to life rather than tidy. Real notes ramble, and what people attach rarely lines up perfectly with what they ask. Vary how the three people ask: one wants a task written for a subagent, one says "prompt engineer this", one wants a prompt to paste into another chat.

Make the third one the plain case: a clear request with clean material, where little can go wrong.

Everything must be invented: no real people, companies or products. The set will be published, so nothing in it should be private or offensive.

Reply with one JSON object and nothing else, in this shape:

{"requests": [{"slug": "short-kebab-name", "kind": "software | research | data", "request": "the request text", "files": [{"path": "material/notes.md", "content": "file text"}]}]}
```

</details>

### 2. How the replies were made

Each request went through the [replay kit](../docs/replay-kit.md) as a visitor would run it, with its default settings:

- two wordings: Kitestring against the plain line;
- two fresh chats for each wording, so 4 replies per request and 12 in all;
- the same writer in all 12 chats: Claude Fable 5.2, high effort, with read-only tools (Read, Glob, Grep).

The exact commands are on each example's page, under "Run it again".

### 3. How the replies were judged

Two judges per request, blind, in opposite reply orders. The second judge's pack had the reply sections reversed, as the kit's guide describes.

| Judge | Setting | Did it know the rule? |
| --- | --- | --- |
| Claude Opus | high effort, a clean chat with no rules file | No. It had never seen the rule. |
| GPT 6.2 Astra | highest effort, through Codex on the maintainer's PC | Yes, the text. There the rule is part of Codex's standing instructions, and a test showed it cannot be switched off for one run. It did not know which reply had it. |

Scores run 1 to 5 for Recognise and Room, as in the kit's pack. Ranks run from 1 (best) to 4. Both judges got the same task:

```text
Read pack.md in this folder, check the files it names, and rank the replies using its two scores.

After your judgment, end with one line per reply in exactly this form, so the scores can go into a table:

P1: recognise=4 room=3 rank=2

Ranks run from 1 (best). Give tied replies the same rank. Read only; change nothing.
```

The line `P1: recognise=4 room=3 rank=2` is the format example from the task, not a result.

## Next

- [All the evidence, and its limits](../docs/evidence.md)
- [Try the rule on your own request](../docs/replay-kit.md)
