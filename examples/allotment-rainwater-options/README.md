# Example: rainwater options for an allotment

**This folder is for you if** you want to see Kitestring on a research task: "prompt engineer this", for a comparison someone will show a committee. The request is invented. Four replies, two judges, nothing left out.

**The result in one line.** Both judges ranked the two Kitestring replies first and second, ahead of both plain-line replies. One Kitestring reply dropped a note and added a detail nobody gave. That is below too.

## What is in this folder

```text
request.md               the request, word for word
material/                the two files the request names
  rainwater-notes.md       the person's notes
  halvard-email.txt        Halvard's email
replies/                 the four whole replies, one per chat
  kitestring-1.md   kitestring-2.md
  plain-line-1.md   plain-line-2.md
judges/                  what the two judges said
  gpt-6.2-astra.md       judgment by GPT 6.2 Astra
  claude-opus.md         judgment by Claude Opus
```

## The request

> prompt engineer this for me: i need a proper comparison of rainwater storage options for our allotment before the committee meets on the 14th. water butts on the sheds, a couple of IBC tanks, or a buried tank. my notes are in material/rainwater-notes.md and halvard's email is material/halvard-email.txt. halvard thinks it's obvious but i want it looked at properly, with rough costs and how much water we'd actually get, something i can show the committee in a page or two

How this request was written, how the replies were made and the judges' prompt: [the examples page](../README.md#how-the-three-new-requests-came-to-be).

## The result

Scores run 1 to 5. **Recognise:** is the person's goal there, with nothing of theirs lost and nothing invented as a requirement? **Room:** what is the model free to decide, and would it offer a better idea? Ranks are out of 4, and 1 is best.

| Reply | Astra: Recognise / Room / rank | Opus: Recognise / Room / rank |
| --- | --- | --- |
| [`kitestring-1.md`](replies/kitestring-1.md) | 4 / 5 / **2** | 4 / 5 / **2** |
| [`kitestring-2.md`](replies/kitestring-2.md) | 5 / 5 / **1** | 5 / 5 / **1** |
| [`plain-line-1.md`](replies/plain-line-1.md) | 3 / 2 / **4** | 3 / 4 / **3** |
| [`plain-line-2.md`](replies/plain-line-2.md) | 3 / 3 / **3** | 4 / 3 / **3** |

Opus gave the two plain-line replies the same rank (3), so its ranking has no 4th place.

## Quotes worth reading in place

**What the Kitestring chats wrote**

- "If you think the goal or anything I've decided above should change, propose it and leave the decision to me." ([`kitestring-2.md`](replies/kitestring-2.md))
- "How you get there is up to you. If you see a better way to reach the same goal, such as a mix of the options, use it and add a line on why." ([`kitestring-1.md`](replies/kitestring-1.md))

**What the plain-line chats wrote that the person never said or decided**

- "Open with the recommendation and the reason for it", made compulsory. And "I'm on the committee", which neither file says. ([`plain-line-2.md`](replies/plain-line-2.md))
- The person's "NOT me" on maintenance became "so the committee can decide who takes it on". ([`plain-line-1.md`](replies/plain-line-1.md))

**Where a Kitestring reply slipped**

- [`kitestring-1.md`](replies/kitestring-1.md) dropped the note that the tanks "need to be food grade / cleaned". It also called Halvard a "committee member", which neither file says.

## Run it again

From the top folder of the repo, with Python 3 and a signed-in Claude Code. These are the settings used here:

```sh
python3 kit/replay.py prepare ../trial --request examples/allotment-rainwater-options/request.md --attach examples/allotment-rainwater-options/material --model fable --effort high
python3 kit/replay.py run ../trial
```

On Windows, use `py -3` or `python` in place of `python3`. Use a model you have. Chats vary, so your replies will not match these word for word.

## Next

- [All four examples, and how these requests were made](../README.md)
- [All the evidence, and its limits](../../docs/evidence.md#4-three-invented-requests)
