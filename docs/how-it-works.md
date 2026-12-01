# How it works

**This page is for you if** you want to know what each of the five lines makes your agent do, what it stops, and what stays yours. About five minutes. If you only want it running, go to [Install in one minute](install.md).

## You hold the string

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/how-it-works-dark.svg">
  <img alt="Diagram: the string you hold carries your goal, decisions, facts and conflicts, while the kite's flight, the way there, is the model's to choose, and a better route is welcome with a line on why." src="../assets/how-it-works-light.svg" width="100%">
</picture>

A **brief** is the prompt your agent writes for another model: a subagent's task, a worker's instructions, or a prompt you ask it to write ("prompt engineer this").

Strong models follow a brief closely. That is useful, and it is also the problem Kitestring answers:

- An instruction written as a command gets carried out, even when the writer only meant it as an idea.
- A guess written in your voice is taken as your decision.

The rule makes your agent keep **what you decided** on the string, and leave **how to get there** to the model.

## The rule, as text

The pictures lose detail on a phone, so here is the rule itself. Copy it from [`rule/kitestring.md`](../rule/kitestring.md) rather than from this page, so the two marker comments come with it. It is about 1 KB.

```markdown
<!-- kitestring:start v1 -->
## Briefs for strong models
Applies to every prompt you write for another model or chat: a subagent's task, a worker's brief, or a prompt the user asks you to write or "prompt engineer". The test: the user should recognise their goal in it and still be surprised by a better way to reach it.
- Goal first, in the user's own words where they gave them, with their reason if they gave one, then what will be checked when the result comes back.
- Read the material the user names before writing. Pass on what they decided, facts the reader cannot find out, and any conflict you found, with both sides. For every instruction you add, ask who decided it; if it was only you, offer it as an idea or cut it.
- Say the way there is the reader's to choose. A better route to the same goal is welcome, with a line on why; a change to the goal or to a decision is proposed, not done.
- Ask for the answer first, then what was done differently from the brief and what was assumed. Under a prompt the user will paste, list what you added that they did not say.
- A lookup, count or other mechanical job gets exact scope and output format instead.
<!-- kitestring:end -->
```

Below, "line 1" means the first bullet, and so on.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/five-lines-dark.svg">
  <img alt="The five lines in brief: goal first in your words, read then pass on what is yours, the way is the model's, report back what changed and what was assumed, and mechanical jobs stay exact." src="../assets/five-lines-light.svg" width="100%">
</picture>

## Line 1 · Goal first (held)

- **Makes the agent:** open the brief with your goal in your own words, add your reason if you gave one, then say what will be checked when the result comes back.
- **Prevents:** a goal reworded until it is the writer's goal, and a brief with no test for "done".
- **Seen in the demo:** the Kitestring chats' prompts open with the person's own sentences: "Help me plan the launch of a weekly newsletter for my small online plant shop." and "What I want from it: more repeat orders, and people replying to the emails." ([`kitestring-1.md`](../examples/plant-shop-newsletter/replies/kitestring-1.md)). One judge said the top two prompts "keep the person's own sentences word for word" ([judgment](../examples/plant-shop-newsletter/judges/claude-opus.md)).

## Line 2 · Read, then pass on (held)

- **Makes the agent:** read the material you named before it writes. Pass on your decisions, facts the reader cannot find out, and any conflict with both sides shown. For every instruction it adds, ask "who decided it?". If the answer is "only me", it becomes an idea you can decline, or it is cut.
- **Prevents:** decisions dropped on the way, a clash in your files quietly settled one way, and the writer's habits turning into your requirements.
- **Seen in the demo:** both sides of a clash, with the numbers: "Sam says Thursday, because Thursday opens best (44% vs 38% for Sunday). Sunday is decided, and the same numbers show 9 replies from 2 Sunday emails against 3 from 2 Thursday emails." ([`kitestring-1.md`](../examples/plant-shop-newsletter/replies/kitestring-1.md)). Without the rule, two chats wrote "I've considered that and I'm staying with Sunday." in the person's voice, and the person never said it ([`no-rules-file-2.md`](../examples/plant-shop-newsletter/replies/no-rules-file-2.md), [`plain-line-2.md`](../examples/plant-shop-newsletter/replies/plain-line-2.md)).
- **Seen in the real check:** a Kitestring prompt said "These are mine to settle, so raise them with me."

## Line 3 · The way is the model's (free)

- **Makes the agent:** tell the reader that the way there is theirs to choose. A better route to the same goal is welcome, with a line on why. A change to the goal or to a decision is proposed, not done.
- **Prevents:** a fixed procedure, a ban on initiative, and a decision overturned without you noticing.
- **Seen in the real check:** a Kitestring prompt said "If you see a better way to reach the same goal, take it and tell me why in a line. If you think the goal or a decided point should change, propose it and wait for my answer." The plain-instruction prompts said "do not add ideas of your own without asking me" and "Leave the rest of my design as it is." The Opus judge said the bottom group "fix a procedure" and "forbid initiative".
- **Seen in the demo:** "If you want to change the goal or one of the two decisions, propose it and don't build it into the plan." ([`kitestring-1.md`](../examples/plant-shop-newsletter/replies/kitestring-1.md)).

## Line 4 · Report back (comes back)

- **Makes the agent:** ask the model for the answer first, then what it did differently from the brief, then what it assumed. When the agent writes a prompt for you to paste, it also lists what it added that you did not say.
- **Prevents:** a closing summary that leaves out the changes, and guesses you cannot tell from your own words.
- **Seen in the demo:** a heading in the chat's reply, "What I added that you did not say", with items such as "1 March 2027 falls on a Monday, so it clashes with your Sunday decision" ([`kitestring-2.md`](../examples/plant-shop-newsletter/replies/kitestring-2.md)).

## Line 5 · Mechanical jobs (exact)

- **Makes the agent:** give a lookup, a count or another mechanical job an exact scope and output format, not open room.
- **Prevents:** freedom where there is nothing to decide. Room helps on a judgment call. A mechanical job has one right answer.
- **Why a line for it:** OpenAI's guidance says to describe a process only when the process is what matters ([Prompting](https://learn.chatgpt.com/docs/prompting)). This line is that exception.

## What is held, what is free

| Held (the string) | Proposed, not done | Free (the flight) |
| --- | --- | --- |
| Your goal, in your words | A change to the goal | The way to reach the goal |
| Your reason, if you gave one | A change to a decision you made | A better route than the one you imagined, with a line on why |
| What will be checked | | |
| Your decisions | | |
| Facts the model cannot find out | | |
| Conflicts, with both sides | | |

Mechanical jobs sit outside the table: nothing is left free there.

## What comes back

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/round-trip-dark.svg">
  <img alt="Flow: your goal goes to your agent, which briefs a strong model, and back come the answer, then what was done differently, then what was assumed." src="../assets/round-trip-light.svg" width="100%">
</picture>

Three things, in this order:

1. The answer.
2. What was done differently from the brief.
3. What was assumed.

Under a prompt you will paste yourself, your agent adds one more list: what it added that you did not say. Delete anything on it you do not want.

## What it costs

- **A somewhat longer reply.** In the demo, the two Kitestring replies (prompt plus the chat's notes) are about 3.4 KB and 4.5 KB. The other four run from about 3.1 KB to about 3.8 KB.
- **Checks the writer adds.** The rule can make the writer add its own test of the result. A judge warned that such a test "could make the model cut a worthwhile setup task". The checks are listed under what the chat added, so you can delete them.
- **About 1 KB in every chat.** The rule sits in the file your agent always loads. Whether that costs you anything noticeable is not measured. See [Why the always-loaded file](where-it-goes.md#why-the-always-loaded-file).

## Notes per model

The rule is the same for every model. These two notes come from the vendors' own guidance, read on 1 December 2026. Use them when you write a brief by hand.

| Model | Its weak spot | What helps |
| --- | --- | --- |
| GPT 6.2 Astra | With unclear intent it may stop and hand back a plan or a question. | Say which decisions are its own. Let it go on with reasonable, reversible assumptions that it names. Say what counts as finished. |
| Claude Fable 5.2 and Opus | The other way: more than was asked, and small changes left out of the closing summary. | Check the list of departures against what was actually changed. "Never" is read as absolute, so use it only where you mean it. |

In the check after install, Codex (GPT 6.2 Astra) at low effort read fewer of the files and carried one of the two conflicts, not both. More in [Evidence](evidence.md). Vendor pages are on the [reading list](sources.md).

## Next

- [Install it in one minute](install.md)
- [See what was tested and where it is thin](evidence.md)
- [Common questions](faq.md)
