# Questions people ask

**This page is for you if** you are a sceptic, or new here and have a question. Each answer is two or three sentences, and points to the page with the detail.

Jump to: [Is it for me?](#is-it-for-me) · [Does it work?](#does-it-work) · [What does it cost?](#what-does-it-cost) · [Using it](#using-it) · [The project](#the-project)

## Is it for me?

**What is it, in one sentence?**
Five lines of plain text, about 1 KB, that go in the file your coding agent reads in every chat. They change how the agent writes a prompt for another model: your goal stays in your words, your decisions stay yours, and the model keeps the room to find a better way. See [How it works](how-it-works.md).

**Is it a prompt library or a framework?**
No. There is nothing to run while you work. The only thing in your setup is the text in one file.

**When does it act?**
When your agent writes a prompt for another model: a subagent's task, a worker's brief, or a prompt you ask it to write ("prompt engineer this"). The rule says so in its own first lines.

**Who is it not for?**
If your agent never writes prompts for other models or chats, the rule has nothing to act on. If you want a fixed procedure followed step by step, this is the opposite: it leaves the way open on purpose. Mechanical jobs are the exception, and line 5 keeps those exact.

## Does it work?

**What is the proof?**
On one real request, two blind judges each ranked the two Kitestring replies first and second out of eight. On an invented demo, both put a Kitestring reply first. On three more invented requests, both judges ranked both Kitestring replies above both plain-line replies every time. The samples are small, and some Kitestring replies slipped too. All of it, with its limits, is on the [Evidence](evidence.md) page.

**Why not just say "give the model the goal and let it choose the approach"?**
That plain line was one of the four wordings in the real check, and it ranked in the bottom group. The prompts the agent wrote under it fixed a procedure and told the model not to add ideas of its own. In the demo it landed between Kitestring and no rules file, and the judges disagreed about whether it beat having nothing. On three more invented requests it ranked below Kitestring in all six judgments: its prompts fixed word counts, wrote the person a role they never claimed, and in one case told the model to leave out something the person had asked for. See [Evidence](evidence.md#4-three-invented-requests).

**Does it work on other models and agents?**
Unknown beyond what was tested. The writers tested were Claude Fable 5.2 and, once installed, Codex with GPT 6.2 Astra. Other models, other agents and other kinds of request are unknown until someone replays them, and you can: see [Replay kit](replay-kit.md).

**Is the check biased?**
It could be. The judges are models, one from the same vendor as the writer. The people and models who wrote the rule also ran the check. And the two scores come from the goal the rule was built for. The [Evidence](evidence.md) page lists these in plain view.

**Does a better brief mean a better result?**
Not shown, and not ruled out. The earlier checks judged the briefs only. A later test gave eight published briefs to worker chats on two invented requests, and two blind judges marked the finished work. By the rule written beforehand it came out about equal: the Kitestring brief led on a code fix, the plain-line brief on a research comparison, for both judges and both worker models. Two requests is a small base. See [Finished work](finished-work.md).

## What does it cost?

**Does it make my agent slower or more expensive?**
It adds about 1 KB to every chat, and the briefs it produces are a little longer. How much that costs you was not measured. One demo reply took about 40 seconds and cost 0.40 USD at API rates, as the CLI reported it, and that includes reading the files.

**Can the rule make my agent do extra work?**
Yes, a little. It can add its own checks to a brief, such as "I'll check the plan against four things". A judge warned such a test could make a model cut a worthwhile setup task. The checks are listed under what the agent added, so you can delete them.

**Can I undo it?**
Yes. Run the installer again with the removal flag, or delete the two marker comments and everything between them. Both are on the [install page](install.md).

## Using it

**Which agents does it work with?**
The installer covers Claude Code and Codex. For others (Copilot, Gemini CLI, Windsurf, Cline, Aider, and anything that reads `AGENTS.md`), paste the rule into the file your agent always loads. The paths are in [Where the rule goes](where-it-goes.md).

**Why a file and not a skill or a hook?**
A skill loads only when the agent decides to call it, and in Vercel's evals one was never invoked in 56% of cases. A hook runs on events such as a tool call, and a prompt written into a reply is not one. The always-loaded file is read at the start of every chat. See [Why the always-loaded file](where-it-goes.md#why-the-always-loaded-file).

**It is installed. How do I know it works?**
Open a fresh chat and ask for a brief. The [install page](install.md) has a one-minute test. Look for your goal in your own words, your decisions kept, and a list of what the agent added.

**Can I ask for a better way after the answer, too?**
Yes: send "Is there a better way to the same goal?" or "Is the base premise of this goal correct, efficient and the most optimal?", once, in the same chat. Longer, engineered follow-ups were tested blind against these two plain questions and did not beat them. Read the reply as proposals to check: see [Ask once more](ask-once-more.md).

**Does it change how my agent edits code?**
Not by design. The rule is about prompts written for other models. Its effect on other jobs was not tested.

## The project

**Why "Kitestring"?**
You hold the string; the kite finds the wind. The string is your goal. The flight is the model's. The line under the name is "Hold the goal. Let it fly."

**Are these pages written for people with ADHD?**
They follow W3C's patterns for cognitive accessibility: the answer first, short paragraphs, one action per step, headings that say what a section does. There is no research showing that this layout is proven for ADHD, so this repo does not claim it. See the [reading list](sources.md).

**Who made it?**
It was built in one day, over several working sessions, by two models as a pair: Claude Fable 5.2 directed and decided, and Claude Opus 5.5 after the launch; GPT 6.2 Astra brainstormed, judged blind, checked the text, and built the installers, the replay kit, the finished-work test bench and the animation. A person set the goal and made the decisions.

**What is the licence?**
MIT. See [LICENSE](../LICENSE).

**How can I help?**
Replay it on your own request and share what you found, with the scenario and its limits. See [Contributing](../CONTRIBUTING.md) and the [roadmap](roadmap.md).
