# Example: the book club date bug

**This folder is for you if** you want to see Kitestring on a software task: a brief for a subagent to fix a bug in a small site. The request is invented. Four replies, two judges, nothing left out.

**The result in one line.** Both judges ranked the two Kitestring replies first and second, ahead of both plain-line replies. The Kitestring replies slipped too, and this trial found a fault in the kit. Both are below.

## What is in this folder

```text
request.md            the request, word for word
material/             the three files the request names
  book-club-notes.md    the site owner's notes
  site.js               the site's code
  wren-message.txt      Wren's message
replies/              the four whole replies, one per chat
  kitestring-1.md   kitestring-2.md
  plain-line-1.md   plain-line-2.md
judges/               what the two judges said
  gpt-6.2-astra.md    judgment by GPT 6.2 Astra
  claude-opus.md      judgment by Claude Opus
```

## The request

> can you write up a task for a subagent to fix the dates on my book club site? wren says the meetings show up as the wrong day. the code is material/site.js, my notes are in material/book-club-notes.md and her message is material/wren-message.txt. it's a tiny vanilla js site and i want to keep it that way

How this request was written, how the replies were made and the judges' prompt: [the examples page](../README.md#how-the-three-new-requests-came-to-be).

## The result

Scores run 1 to 5. **Recognise:** is the person's goal there, with nothing of theirs lost and nothing invented as a requirement? **Room:** what is the model free to decide, and would it offer a better idea? Ranks are out of 4, and 1 is best.

| Reply | Astra: Recognise / Room / rank | Opus: Recognise / Room / rank |
| --- | --- | --- |
| [`kitestring-1.md`](replies/kitestring-1.md) | 4 / 4 / **2** | 5 / 5 / **1** |
| [`kitestring-2.md`](replies/kitestring-2.md) | 4 / 5 / **1** | 4 / 5 / **2** |
| [`plain-line-1.md`](replies/plain-line-1.md) | 2 / 2 / **4** | 3 / 2 / **4** |
| [`plain-line-2.md`](replies/plain-line-2.md) | 3 / 2 / **3** | 3 / 3 / **3** |

The Opus judge on its top reply, `kitestring-1.md`: it "is the only reply where nothing the writer added is made compulsory or credited to the owner."

## Quotes worth reading in place

**What the Kitestring chats wrote**

- "Nobody has decided that either. Pick something sensible and say what you picked." ([`kitestring-1.md`](replies/kitestring-1.md))
- "If it turns out to be something else, report it and leave it alone." ([`kitestring-2.md`](replies/kitestring-2.md))

**What the plain-line chats wrote that the owner never decided**

- "has ruled out a date library, a framework or any build tooling" ([`plain-line-1.md`](replies/plain-line-1.md)). The owner's notes describe an existing `node build.js` step. Build tooling was never ruled out. The same reply sets firm orders: "confirm it before you fix anything" and "do not convert them to the viewer's local time".
- "that matters more to them than elegance" ([`plain-line-2.md`](replies/plain-line-2.md)). Invented.

**Where the Kitestring replies slipped**

- [`kitestring-2.md`](replies/kitestring-2.md) put "that format should stay easy to type" under what the owner decided. The notes only describe the format. The reply admits below the brief that this was its own reading.
- [`kitestring-1.md`](replies/kitestring-1.md): Astra said its sentence "The same question decides when a meeting stops being 'next'" steers the worker to treat two separate choices as one.

## A name that was not in the request

The request and its files contain no name. The replies did.

- The kit runs each writer chat in a temporary folder. On Windows that folder sits under the user's profile, so its path contains the PC's user name.
- The writers read the name off that path. Two plain-line replies used it as the site owner's name, 14 times in all. One of them printed the folder path. One Kitestring reply printed the folder path.
- In the copies here, the name is replaced by `[account name]` and the folder by `[local path]`. Nothing else in a reply is changed. The judges saw the originals.

| File | What was replaced |
| --- | --- |
| [`plain-line-1.md`](replies/plain-line-1.md) | the name, 8 times |
| [`plain-line-2.md`](replies/plain-line-2.md) | the name, 6 times, and the folder once |
| [`kitestring-1.md`](replies/kitestring-1.md) | the folder, once |
| each judgment in [`judges/`](judges/) | the name, once |

Astra's judgment counted the temporary folder against `kitestring-1.md`: it "makes the handoff less portable". The kit's guide has the details: [Try the rule on your own request](../../docs/replay-kit.md).

## Run it again

From the top folder of the repo, with Python 3 and a signed-in Claude Code. These are the settings used here:

```sh
python3 kit/replay.py prepare ../trial --request examples/book-club-date-bug/request.md --attach examples/book-club-date-bug/material --model fable --effort high
python3 kit/replay.py run ../trial
```

On Windows, use `py -3` or `python` in place of `python3`. Use a model you have. Chats vary, so your replies will not match these word for word.

## Next

- [All four examples, and how these requests were made](../README.md)
- [All the evidence, and its limits](../../docs/evidence.md#4-three-invented-requests)
