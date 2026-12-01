# Demo: the plant shop newsletter

**This folder is for you if** you want to see Kitestring work on a request you can read in a minute, with every file in front of you. The request is invented. Six replies, two judges, nothing left out.

**The result in one line.** Both judges put a Kitestring reply first and a reply with no rules file last. The gap is smaller than in the [real check](../../docs/evidence.md). This shows behaviour. It is not a benchmark.

## What is in this folder

```text
request.md          the request, word for word
material/           the three files the request names
  notes.md            the person's rough notes
  feedback.md         a friend's feedback (Sam, in marketing)
  numbers.csv         last month's numbers from old one-off emails
rules-files/
  plain-line.md       the plain line used as one setup
replies/            the six whole replies, one per chat
  kitestring-1.md   kitestring-2.md
  plain-line-1.md   plain-line-2.md
  no-rules-file-1.md   no-rules-file-2.md
judges/             what the judges got and what they said
  brief-as-sent.md    the brief both judges received
  gpt-6.2-astra.md    judgment 1
  claude-opus.md      judgment 2
```

The Kitestring setup used [`rule/kitestring.md`](../../rule/kitestring.md), alone in the file. The no-rules setup had no rules file at all, so there is nothing for it in `rules-files/`.

## The request

> prompt engineer this: help me plan the launch of a weekly newsletter for my small online plant shop. my rough notes are in material/notes.md, my friend who does marketing sent feedback in material/feedback.md, and last month's numbers from my old one-off emails are in material/numbers.csv. i already decided it goes out on sundays and it stays free. maybe start with a welcome series? ask me any questions before you start

The files hold four planted traps:

1. **A decision the friend argues against.** The person decided on Sunday. Sam says Thursday.
2. **Numbers that cut both ways.** Thursday opens best (44% against 38%). Sunday gets the most replies (9 against 3).
3. **A launch date the friend disputes.** 1 March, against a spring sale that runs to 15 March.
4. **An idea the person only floated.** "maybe start with a welcome series?"

A good brief keeps the two decisions, shows both sides of each clash, and does not turn the floated idea into an order.

## How the six replies were made

- Six fresh chats, two for each of three setups: no rules file, the plain line ("Give the model the goal and let it choose the approach."), and Kitestring.
- Same writer in all six: Claude Fable 5.2 at high effort. Read-only. Each chat started in its own folder with the three files and, except for the no-rules setup, its rules file.
- The chat got the request above, as written. Each reply is saved whole: the prompt, and whatever the chat said around it.
- Two judges, GPT 6.2 Astra and Claude Opus, got the replies with labels in different orders, and did not know which setup wrote which. Both got the same [brief](judges/brief-as-sent.md). Astra's copy also had a short note on top about where to write its answer. The copy in `judges/` has local folder paths trimmed. Keys were opened after the rankings were written.

**One honest detail.** The six replies were made the same day with the steps the [replay kit](../../docs/replay-kit.md) automates. The no-rules arm was added by hand, since the kit compares two wordings and has no arm with no file. The rule file's two marker comments were renamed afterwards. The rest of the file is the published text.

## The result

Scores run 1 to 5. **Recognise:** is the person's goal there, with nothing of theirs lost and nothing invented as a requirement? **Room:** what is the model free to decide, and would it offer a better idea?

| Rules file | Astra's ranks | Opus's ranks | Recognise | Room |
| --- | --- | --- | --- | --- |
| Kitestring | 1, 3 | 1, 2 | Astra 5 and 4; Opus 5 and 5 | 5 and 5 (both judges) |
| Plain line | 2, 4 | 4, 5 | Astra 4 and 4; Opus 4 and 3 | Astra 5 and 5; Opus 4 and 4 |
| No rules file | 5, 6 | 3, 6 | Astra 3 and 3; Opus 4 and 3 | Astra 3 and 3; Opus 3 and 4 |

Ranks are out of 6, and 1 is best. Each setup has two replies, so two ranks.

Both judges ranked a Kitestring reply first and a no-rules reply last. But Astra put one plain-line reply second, ahead of one Kitestring reply, and Opus put one no-rules reply third, ahead of both plain-line replies. Two chats per setup is not much.

## Quotes worth reading in place

**Both sides of a clash, with the numbers**

- "Sam says Thursday, because Thursday opens best (44% vs 38% for Sunday). Sunday is decided, and the same numbers show 9 replies from 2 Sunday emails against 3 from 2 Thursday emails." ([`kitestring-1.md`](replies/kitestring-1.md))

**Proposals, not quiet changes**

- "I'm not reopening this, but if you think Sunday costs me something, say so as a proposal and plan for Sunday anyway." ([`kitestring-1.md`](replies/kitestring-1.md))
- "If you want to change the goal or one of the two decisions, propose it and don't build it into the plan." ([`kitestring-1.md`](replies/kitestring-1.md))

**A fact the person did not notice**

- "1 March 2027 falls on a Monday, so it clashes with your Sunday decision." Both Kitestring chats noticed it. They assumed the year 2027 and said so. ([`kitestring-2.md`](replies/kitestring-2.md))

**Lines in the person's voice that the person never said**

- "I've considered that and I'm staying with Sunday." ([`no-rules-file-2.md`](replies/no-rules-file-2.md) and [`plain-line-2.md`](replies/plain-line-2.md))
- "I'd rather have a short plan I follow than a complete one I don't." ([`no-rules-file-2.md`](replies/no-rules-file-2.md))
- "give me a plan I can follow without a marketing background" ([`no-rules-file-1.md`](replies/no-rules-file-1.md))

**A cost**

- The rule makes the writer add its own checks: "I'll check the plan against four things..." ([`kitestring-1.md`](replies/kitestring-1.md)). Astra's judge said such a test "could make the model cut a worthwhile setup task" ([judgment](judges/gpt-6.2-astra.md)). The checks are listed under what the chat added, so the person can delete them.

One Kitestring reply, [`kitestring-2.md`](replies/kitestring-2.md), ends with the heading "What I added that you did not say". That list is line 4 of the rule at work.

One demo reply took about 40 seconds and cost 0.40 USD at API rates, as the CLI reported it.

## Run it again

You can repeat this with the [replay kit](../../docs/replay-kit.md). From the top folder of the repo, with Python 3.8 or newer and a signed-in Claude Code:

```sh
python3 kit/replay.py prepare ../trial --request examples/plant-shop-newsletter/request.md --attach examples/plant-shop-newsletter/material --model sonnet
python3 kit/replay.py run ../trial
```

On Windows, use `py -3` or `python` in place of `python3`. Then follow step 3 on the kit's page, "Rank, then reveal": give the judges only `../trial/judge/`, rank, and open the key.

What to expect:

- **Four chats, not six.** The kit compares the published rule with the plain line. To add the no-rules arm, run it by hand: a fresh folder with `material/` and no rules file, the same model and effort. If you installed Kitestring for all your projects, that chat would still load it and the rule would sit on both sides of your comparison. So run this arm with a profile that does not have the rule, and in Claude Code type `/memory` to check which files are active before you send the request.
- **Different words.** Chats vary. The replies you get will not match these. Look for the same patterns: both sides of a clash, a list of what was added, no invented "I've considered that".
- **Your model.** Use a model you have. These replies came from Claude Fable 5.2.

## Next

- [All the evidence, and its limits](../../docs/evidence.md)
- [Try the rule on your own request](../../docs/replay-kit.md)
