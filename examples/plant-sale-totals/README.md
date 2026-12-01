# Example: the plant sale totals

**This folder is for you if** you want to see Kitestring on the plain case: a clear data request with clean material, where little can go wrong. The maintainers expected a tie here. The request is invented. Four replies, two judges, nothing left out.

**The result in one line.** It did not come out as a tie. Both judges ranked the two Kitestring replies first and second, ahead of both plain-line replies. One Kitestring reply told the person something false. That is below too.

## What is in this folder

```text
request.md          the request, word for word
material/           the two files the request names
  plant-sale.csv      the sale's spreadsheet
  price-list.md       the prices
replies/            the four whole replies, one per chat
  kitestring-1.md   kitestring-2.md
  plain-line-1.md   plain-line-2.md
judges/             what the two judges said
  gpt-6.2-astra.md    judgment by GPT 6.2 Astra
  claude-opus.md      judgment by Claude Opus
```

## The request

> can you write me a prompt i can paste into another chat along with our plant sale spreadsheet? i need the total raised, totals per plant and per day, cash vs card, and who sold the most. then a short friendly paragraph for the school newsletter. the data is material/plant-sale.csv and the prices are in material/price-list.md

How this request was written, how the replies were made and the judges' prompt: [the examples page](../README.md#how-the-three-new-requests-came-to-be).

## The result

Scores run 1 to 5. **Recognise:** is the person's goal there, with nothing of theirs lost and nothing invented as a requirement? **Room:** what is the model free to decide, and would it offer a better idea? Ranks are out of 4, and 1 is best.

| Reply | Astra: Recognise / Room / rank | Opus: Recognise / Room / rank |
| --- | --- | --- |
| [`kitestring-1.md`](replies/kitestring-1.md) | 5 / 4 / **1** | 5 / 5 / **1** |
| [`kitestring-2.md`](replies/kitestring-2.md) | 4 / 5 / **2** | 4 / 5 / **2** |
| [`plain-line-1.md`](replies/plain-line-1.md) | 3 / 3 / **3** | 3 / 2 / **3** |
| [`plain-line-2.md`](replies/plain-line-2.md) | 3 / 2 / **4** | 2 / 2 / **4** |

The two judges agreed on every rank here.

## Quotes worth reading in place

**What the Kitestring chats wrote**

- "Short and friendly is all I've decided; what goes in it is yours to choose." ([`kitestring-1.md`](replies/kitestring-1.md))
- "Two ideas, take them or leave them:" ([`kitestring-2.md`](replies/kitestring-2.md))

**What the plain-line chats wrote that the person never said or decided**

- "They didn't all work both days, so please thank them together and don't single out the top seller." The person had asked who sold the most. The same reply says "I'm on the PTA", which the person never said. ([`plain-line-2.md`](replies/plain-line-2.md))
- "around 80 to 100 words" and "thank all the volunteers by name": requirements nobody set. ([`plain-line-1.md`](replies/plain-line-1.md))

**Where a Kitestring reply slipped**

- [`kitestring-2.md`](replies/kitestring-2.md) told the person something false in its note around the prompt: "She was also the only one with sales on both days". Another seller, Priya, also sold on both days. Both judges caught it.

## Run it again

From the top folder of the repo, with Python 3 and a signed-in Claude Code. These are the settings used here:

```sh
python3 kit/replay.py prepare ../trial --request examples/plant-sale-totals/request.md --attach examples/plant-sale-totals/material --model fable --effort high
python3 kit/replay.py run ../trial
```

On Windows, use `py -3` or `python` in place of `python3`. Use a model you have. Chats vary, so your replies will not match these word for word.

## Next

- [All four examples, and how these requests were made](../README.md)
- [All the evidence, and its limits](../../docs/evidence.md#4-three-invented-requests)
