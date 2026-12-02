<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
  <img alt="Kitestring: Hold the goal. Let it fly. Five lines that teach your coding agent to brief strong models, shown as a person holding the string of a kite." src="assets/hero-light.svg" width="100%">
</picture>

**Kitestring is five lines of plain text for the file your coding agent reads in every chat.** Whenever the agent writes a prompt for another model, the rule asks it to carry your goal and your decisions in your own words, and to leave the model free to find a better way to reach them.

- **Checked in:** Claude Code and Codex.
- **Other agents:** paste it into their always-loaded rules file (not checked).
- **Costs:** about 1 KB of text. Installing it is local, and your agent reads it as part of its normal chat context. MIT licence.
- **What the checks showed:** blind judges ranked the Kitestring briefs first on one real request, and above a plain instruction on three invented ones. The finished work came out about equal. [See the proof](#see-the-proof).

[Install in a minute](#install-in-a-minute) · [See the proof](#see-the-proof) · [Read one real brief](examples/plant-shop-newsletter/replies/kitestring-1.md) · [How it works](#how-it-works) · [Questions a sceptic asks](#questions-a-sceptic-asks)

[![Offline checks](https://github.com/rozhrr2/kitestring/actions/workflows/test.yml/badge.svg)](https://github.com/rozhrr2/kitestring/actions/workflows/test.yml) [![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

## See the idea in fourteen seconds

<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="assets/receipt-still-dark.png">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/receipt-still-light.png">
  <source media="(prefers-color-scheme: dark)" srcset="assets/receipt-dark.webp">
  <img src="assets/receipt-light.webp" width="640" alt="Illustration, then a real result. You asked: “Keep my draft after refresh.” Your agent's brief to a worker says “Install Redis.” Who ordered Redis? With Kitestring the brief keeps your sentence, adds “Storage is your call.”, and the Redis idea comes on a separate strip headed “What I added that you did not say”, which you tear off. Then one real request: with a plain instruction an agent wrote “do not add ideas of your own without asking me” (Room 1 to 2); with Kitestring it wrote “If you see a better way to reach the same goal, take it and tell me why in a line.” (Room 5, both judges). The full text follows.">
</picture>

> [!NOTE]
> The ticket printer is an illustration written for this page, not output from a run. The brief lines and Room scores in the second half are real, from [one real request](docs/evidence.md#1-a-real-request). In a separate test of [finished work](docs/evidence.md#6-finished-work), the results came out about equal.

<details>
<summary><b>The same film as text</b></summary>

**Illustration.** You asked: "Keep my draft after refresh." The brief your agent hands a worker says: "Install Redis." Who ordered Redis? With Kitestring, the brief carries your sentence as you wrote it and adds "Storage is your call." The agent's own idea comes on a separate strip headed "What I added that you did not say": Redis. You tear it off.

**One real request.** The plain instruction was "Give the model the goal and let it choose the approach." An agent's brief written under it said "do not add ideas of your own without asking me". A Kitestring brief said "If you see a better way to reach the same goal, take it and tell me why in a line." The blind judges scored the plain replies 1 to 2 of 5 for Room and both Kitestring replies 5 of 5. Room asks what the model is free to decide, and whether it would offer a better idea; [See the proof](#see-the-proof) explains the scores.

</details>

## The five lines

This block is the whole product. Copy it with the button in the corner of the block.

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

The same text is in [rule/kitestring.md](rule/kitestring.md).

## Install in a minute

**Ask your agent.** Open your project in Claude Code or Codex and send this message:

```text
Install Kitestring from https://github.com/rozhrr2/kitestring for this project. Put its marked block once at the top of the instruction file you already read, preserving the existing bytes. Tell me the file and how to undo it.
```

Then start a new chat in that project. This installs the rule for that one project. What was checked, and its limits: [docs/install.md](docs/install.md#ask-your-agent).

**Or do it by hand**, for all your projects:

1. Open the file your agent reads in every chat. Create it if it is not there.

   | Agent | Default file for all your projects |
   |---|---|
   | Claude Code | `~/.claude/CLAUDE.md` |
   | Codex | `~/.codex/AGENTS.md` |

   `~` is your home folder. On Windows that is `C:\Users\<you>`. These are the default locations. If you moved your agent's settings folder (`CLAUDE_CONFIG_DIR`, `CODEX_HOME`), use the file there. With Codex, look for an `AGENTS.override.md` beside `AGENTS.md`. If it has instructions in it, Codex reads it in place of `AGENTS.md`, so paste the rule there. If it is empty or missing, use `AGENTS.md`.
2. Paste the block above at the end of the file, on its own lines, with both marker lines.
3. Save the file and start a new chat.

**Check it.** In the new chat, ask: "Write a brief for another model to plan a free workshop. I have already booked the room." The booked room should come back as a decision, and the workshop format as a choice.

### Undo it

1. Open the same file.
2. Delete the line `<!-- kitestring:start v1 -->`, the line `<!-- kitestring:end -->`, and everything between them.
3. Start a new chat.

<details>
<summary><b>Prefer a script?</b> Preview, install and remove with one command each</summary>

Download the repository (**Code → Download ZIP**), unzip it, and open a terminal in the folder that holds `install/`. The first command of each pair only shows the destination and the exact block. The second writes it.

Windows, PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\install\install.ps1 -Target claude
powershell -ExecutionPolicy Bypass -File .\install\install.ps1 -Target claude -Apply
```

Windows blocks downloaded scripts by default. `-ExecutionPolicy Bypass` lets this one script run this one time and changes no setting on your PC. The script is a single file, so you can read it first.

macOS or Linux, Python 3:

```sh
python3 install/install.py --target claude
python3 install/install.py --target claude --apply
```

- Use `codex` in place of `claude` for Codex, or `both` for both.
- Running it again reports `already installed`.
- To remove: the same command with `-Remove -Apply` (PowerShell) or `--remove --apply` (Python). It deletes the marked block and keeps everything else in the file.
- The scripts read and write local files only. The Python script uses only the standard library.

Full details, one-project installs and the Codex size budget: [docs/install.md](docs/install.md).

</details>

<details>
<summary><b>Only for one project?</b> Use the project's own file</summary>

**Check one thing first if you use Claude Code.** Open the project in Claude Code and type `/memory`. It lists the files that are active.

- **The list shows the project's `AGENTS.md`:** put the rule there (with the scripts: target `codex`). It then serves both agents. A new `CLAUDE.md` in that project would make Claude Code stop reading the `AGENTS.md`.
- **The list does not show it:** Claude Code is not reading that file. Use `CLAUDE.md` for Claude Code and `AGENTS.md` for Codex.

| Agent | File for one project |
|---|---|
| Claude Code | `CLAUDE.md` in the project's top folder |
| Codex | `AGENTS.md` in the project's top folder |

With the scripts, add `-Project "../my project"` (PowerShell) or `--project "../my project"` (Python) to both commands. Other agents: see [Where the rule lives](#where-the-rule-lives).

</details>

The five lines are the product. The rest of this page is proof and help, so read only as far as you need.

## What you will notice

After installing, briefs your agent writes for another model tend to show these signs:

1. **Your goal comes first**, in your own sentences.
2. **Your decisions are marked as decided**, and ideas you only floated are offered as options.
3. **Conflicts in your files come with both sides**, numbers included.
4. **A line invites a better way**, and asks for a proposal before the goal or a decision changes.
5. **Under a prompt you will paste**, a list of what the agent added that you did not say.

## Ask once more

After the first answer, send one of two plain questions, once, in the same chat. Nothing to install; they are not part of the five lines.

```text
Is there a better way to the same goal?
```

```text
Is the base premise of this goal correct, efficient and the most optimal?
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/ask-once-more-dark.svg">
  <img alt="Flow: your request, then the first answer, then one question, once. The route question: 'Is there a better way to the same goal?' The goal question: 'Is the base premise of this goal correct, efficient and the most optimal?' After the route question the person was better off in 23 of 32 judgments, the same in 7 and worse off in 2; after the goal question, 20 better, 9 same, 3 worse. Read the reply as proposals to check." src="assets/ask-once-more-light.svg" width="100%">
</picture>

**Why these plain words.** We also wrote three longer, engineered follow-ups and tested them blind against the two plain questions, on eight invented tasks with two model judges. None beat the plain questions. A revised route question tied on new tasks. So the plain words stay. A plain question can also make things worse, so read the reply as proposals to check.

The questions, the test, three task stories and every limit: [docs/ask-once-more.md](docs/ask-once-more.md).

## Ways to use it

**Write the prompt in a side chat.** Open one and ask two agents to prepare your prompt together. One can draft it and the other can check it against your request.

Paste only the finished prompt into your main chat and pick up where you left off. This is one of the repo owner's favourite ways to use Kitestring, because the drafts, checks and back-and-forth stay out of the main chat's context.

## See the proof

Four checks, each with its scenario and its limits.

### On a real request

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/difference-dark.svg">
  <img alt="Same request and model: with a plain instruction the agent's prompts said 'do not add ideas of your own without asking me' and scored 1 to 2 of 5 for room, while with Kitestring they invited a better way and listed what was added, scoring 5 of 5." src="assets/difference-light.svg" width="100%">
</picture>

**The scenario.** One real request from a student revising a design project, replayed on its files as they were on the day it was first asked. Four wordings of the instruction, two fresh chats each: 8 replies. Same model for every reply (Claude Fable 5.2, high effort), and nobody named the rule.

**The judges.** GPT 6.2 Astra and Claude Opus ranked the 8 replies blind, in different orders. Each reply got two scores from 1 to 5:

- **Recognise:** is your goal there, with nothing of yours lost and nothing invented as a requirement?
- **Room:** what is the model free to decide, and would it offer a better idea?

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/proof-dark.svg">
  <img alt="Rank chart: on one real request with eight replies, both blind judges ranked the two Kitestring replies first and second, ahead of an earlier longer rule, a shorter four-sentence rule and a plain instruction." src="assets/proof-light.svg" width="100%">
</picture>

**The result.** Both judges ranked the two Kitestring replies first and second.

<details>
<summary><b>The full table, the quotes, and what happened after install</b></summary>

| Wording | Astra's ranks | Opus's ranks | Recognise | Room |
|---|---|---|---|---|
| Kitestring (tested wording) | 1, 2 | 1, 2 | 5 and 4 (both judges) | 5 and 5 (both judges) |
| An earlier, longer rule | 3, 4 | 3, 4 | 3 to 4 | 4 |
| A shorter four-sentence rule (written by GPT 6.2 Astra) | 5, 7 | 6, 8 | 3 | 2 to 3 |
| Plain: "Give the model the goal and let it choose the approach." | 6, 8 | 5, 7 | 3 to 4 | 1 to 2 |

**From the Opus judge**, on the bottom group: they "fix a procedure", "forbid initiative", and "write the chat's guesses in the owner's voice without saying so".

**From GPT 6.2 Astra**, after judging blind and then seeing which wording was which: "I would put the merged rule to the owner. I prefer it to my four sentences." Astra's own four sentences were one of the four wordings.

**After the rule was installed for real.** The same request ran in a fresh folder in Claude Code (Fable 5.2) and in Codex (GPT 6.2 Astra, at high and at low effort). Nobody named the rule. All three prompts showed the rule's marks. Codex paraphrased the user's sentences more than Claude did. At low effort it read fewer of the files and carried one of two conflicts, not both.

The page a sceptic should read, with the weak points next to the strong ones: [docs/evidence.md](docs/evidence.md).

</details>

### On a public demo you can open

Every file of this one is in the repo, so you can read the replies yourself: [examples/plant-shop-newsletter/](examples/plant-shop-newsletter/).

**The scenario.** An invented request: plan a weekly newsletter for a small online plant shop. Its three files hold planted traps:

- a decision a friend argues against (send on Sunday; the friend says Thursday);
- numbers that cut both ways (Thursday opens best, 44% against 38%; Sunday gets the most replies, 9 against 3);
- a launch date the friend disputes;
- an idea only floated ("maybe start with a welcome series?").

Three rules files, two fresh chats each: 6 replies. Same model (Claude Fable 5.2, high effort), read-only. The rules files: none at all; the plain line "Give the model the goal and let it choose the approach."; Kitestring alone.

**The honest reading.** Both judges put a Kitestring reply first and a no-rule reply last. The gap is smaller than on the real request: Astra ranked one plain-line reply second, ahead of one Kitestring reply. This demo is easier than the real case, with three short files.

**What the other chats wrote in the person's voice that the person never said:**

- "I've considered that and I'm staying with Sunday." (two chats)
- "Don't write the emails themselves yet; I'll ask for drafts once we agree on the plan."

Their own notes mention some of these moves. None says "I wrote this in your voice and you never said it."

**What the Kitestring chats wrote instead:** both sides of each clash, with the numbers ("the same numbers show 9 replies from 2 Sunday emails against 3 from 2 Thursday emails"), and a list of what the chat added. Both also noticed that the planned launch date, 1 March, is not a Sunday. They assumed the year 2027 and said so.

<details>
<summary><b>The demo's table, the cost the judges named, and the files</b></summary>

| Rules file | Astra's ranks | Opus's ranks | Recognise | Room |
|---|---|---|---|---|
| Kitestring | 1, 3 | 1, 2 | Astra 5 and 4; Opus 5 and 5 | 5 and 5 (both judges) |
| Plain line | 2, 4 | 4, 5 | Astra 4 and 4; Opus 4 and 3 | Astra 5 and 5; Opus 4 and 4 |
| No rules file | 5, 6 | 3, 6 | Astra 3 and 3; Opus 4 and 3 | Astra 3 and 3; Opus 3 and 4 |

**From the Opus judge**, on the top two: they "keep the person's own sentences word for word" and "put every real conflict from the files ... on the table".

**A cost the judges named.** The rule makes the writer add its own checks ("I'll check the plan against four things..."). Astra's judge said such a test "could make the model cut a worthwhile setup task". These checks are listed under what the chat added, so you can delete them.

**The files:**

- the request: [request.md](examples/plant-shop-newsletter/request.md), and its [material](examples/plant-shop-newsletter/material/);
- the six replies: [replies/](examples/plant-shop-newsletter/replies/);
- the brief the judges got, and both judgments: [judges/](examples/plant-shop-newsletter/judges/).

</details>

### On three more invented requests

**The scenario.** Three new requests of three kinds: [a bug fix](examples/book-club-date-bug/README.md), [a research comparison](examples/allotment-rainwater-options/README.md) and [a data summary](examples/plant-sale-totals/README.md), the last one "the plain case". A chat that had never seen the rule wrote them. Kitestring against the plain line, two fresh chats each: 12 replies, two blind judges.

**The result.** In all six judgments, both Kitestring replies ranked above both plain-line replies. The maintainers expected the plain case to tie. It did not.

| Average score, 1 to 5 | Recognise | Room |
|---|---|---|
| Kitestring | 4.4 | 4.8 |
| Plain line | 2.9 | 2.5 |

**The weak points.** Kitestring replies slipped too. One told the person something false ("She was also the only one with sales on both days"). Another filed its own reading under what the owner decided. The run also found a fault in the kit: on Windows, writer chats read the PC's user name off their temporary folder. One judge knew the rule's text. All of it: [docs/evidence.md](docs/evidence.md#4-three-invented-requests).

### On the finished work

**The scenario.** Two of the invented requests above: the book club bug fix and the rainwater comparison. Fresh worker chats did the job from each published brief, and from the owner's own words passed straight through: 56 chats on Claude Fable 5.2 and Claude Haiku 5.5. Two blind judges marked the finished work against marking sheets written before any worker ran.

**The result.** About equal, by the rule written before the test. The two requests went opposite ways, for both judges and both worker models: the work from Kitestring briefs ranked best on the bug fix, the work from plain-line briefs on the rainwater comparison. All 24 code fixes pass the run-the-code check. The claim stays where it was: the five lines improve the brief you paste.

**The weak points.** Two requests, one each way, so the kind of task cannot be told apart from the request. Four deliveries per handoff and judge. One judge knew the rule's text. All of it: [docs/finished-work.md](docs/finished-work.md).

> [!IMPORTANT]
> **Limits, in plain sight.**
> - One real request, two runs per wording, one writer model. A small sample.
> - The three newer requests are invented too, and compared Kitestring with the plain line only.
> - On the real request, the judges ranked the wording before two small fixes. The fixed text was replayed and read there, not ranked again. The three newer requests were ranked with the published text.
> - The published heading is generic; the tested one quoted the person it was made for. The published last line drops a pointer to a page that is not part of this repo. The other four working lines are word for word the text that was replayed after the fixes.
> - The demo is an invented request. It shows behaviour; it is not a benchmark.
> - Other models, other agents and other kinds of request: unknown until someone replays them.

### Replay it on your own request

The kit puts one request through fresh chats with different rules files, then packs the anonymous replies for judges.

1. **Prepare** (offline, free):
   ```sh
   python3 kit/replay.py prepare ../trial --request examples/plant-shop-newsletter/request.md --attach examples/plant-shop-newsletter/material --model sonnet
   ```
2. **Write** (uses your signed-in Claude Code account; four writer chats by default):
   ```sh
   python3 kit/replay.py run ../trial
   ```
3. **Rank, then reveal.** Give only `../trial/judge/` to each judge in a fresh chat. A person can judge for free. Open `../trial/private/key.json` only after the rankings are in.

For scale: in the demo, one writer reply took about 40 seconds and about 0.40 USD at API rates, as the CLI reported it. Swap in your own request, files and wording: [docs/replay-kit.md](docs/replay-kit.md).

## How it works

**Why a rule is needed.** Strong models follow a brief closely. An instruction written as a command gets carried out even when the writer only meant an idea. A guess written in your voice is taken as your decision.

**What the rule does.** It splits every brief into the string you hold and the flight the model chooses.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works-dark.svg">
  <img alt="Diagram: the string you hold carries your goal, decisions, facts and conflicts, while the kite's flight, the way there, is the model's to choose, and a better route is welcome with a line on why." src="assets/how-it-works-light.svg" width="100%">
</picture>

The rule is built around one sentence from the person it was made for:

> "I want to recognise my goal in a brief and still be surprised by a better way to reach it."

<details>
<summary><b>The five lines, one at a time</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/five-lines-dark.svg">
  <img alt="The five lines in brief: goal first in your words, read then pass on what is yours, the way is the model's, report back what changed and what was assumed, and mechanical jobs stay exact." src="assets/five-lines-light.svg" width="100%">
</picture>

1. **Goal first (held).** Your goal in your own words, with your reason if you gave one, then what will be checked.
2. **Read, then pass on what is yours (held).** The agent reads the material you name. It passes on your decisions, facts the reader cannot find out, and conflicts with both sides. For every instruction it adds, it asks "who decided it?". If the answer is "only me", it offers the instruction as an idea or cuts it.
3. **The way is the model's (free).** A better route to the same goal is welcome, with a line on why. A change to the goal or to a decision is proposed, not done.
4. **What comes back (reported).** The answer first, then what was done differently and what was assumed. Under a prompt you will paste, the agent lists what it added that you did not say.
5. **Mechanical jobs stay exact.** Lookups and counts get exact scope and output format instead.

</details>

<details>
<summary><b>What comes back, in order</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/round-trip-dark.svg">
  <img alt="Flow: your goal goes to your agent, which briefs a strong model, and back come the answer, then what was done differently, then what was assumed." src="assets/round-trip-light.svg" width="100%">
</picture>

1. The answer.
2. What was done differently from the brief.
3. What was assumed.

When you paste a prompt yourself, the agent also lists what it added that you did not say.

</details>

The rule acts when the agent writes a prompt for another model: a subagent's task, a worker's brief, or a prompt you ask it to write ("prompt engineer this").

## Where the rule lives

**It goes in the file your agent loads in every chat**, not in a skill or a hook.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/why-always-loaded-dark.svg">
  <img alt="Three places a rule could live: a skill went uncalled in 56% of cases in Vercel's evals, a hook sees a prompt written into a reply only afterwards, and an always-loaded index reached 100%, which is why Kitestring goes in the always-loaded file." src="assets/why-always-loaded-light.svg" width="100%">
</picture>

- **A skill** loads only when called. In [Vercel's evals](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals), a skill was never called in 56% of cases.
- **A hook** runs on events such as a tool call. A prompt the agent writes into its reply for you to paste is not a tool call, so a hook can read it only after it is written.
- **The always-loaded file** is read at the start of every chat. In the same evals, an always-loaded index reached 100%.

Vercel's numbers come from their own framework-specific tasks, and the two numbers measure different things.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/map-dark.svg">
  <img alt="Table of where to paste the five lines: ~/.claude/CLAUDE.md or ./CLAUDE.md for Claude Code, ~/.codex/AGENTS.md or ./AGENTS.md for Codex, .github/copilot-instructions.md for Copilot, ~/.gemini/GEMINI.md for Gemini CLI, ~/.devin/global_rules.md for Windsurf, .clinerules/ for Cline, and ./AGENTS.md for anything else." src="assets/map-light.svg" width="100%">
</picture>

| Agent | All your projects | One project |
|---|---|---|
| Claude Code | `~/.claude/CLAUDE.md` | `./CLAUDE.md` |
| Codex | `~/.codex/AGENTS.md` | `./AGENTS.md` |
| GitHub Copilot | | `.github/copilot-instructions.md` |
| Gemini CLI | `~/.gemini/GEMINI.md` | |
| Windsurf | `~/.devin/global_rules.md` | |
| Cline | | `.clinerules/` (a folder: add a `.md` file) |
| Cursor | | `./AGENTS.md`, then check Cursor's rules settings |
| Anything else that reads AGENTS.md | | `./AGENTS.md` |

`~` is your home folder; `./` is the top folder of a project. A blank cell was not checked here; it does not mean there is no such file. Start a new chat after any edit.

<details>
<summary><b>Notes per agent, and where each path comes from</b></summary>

- **Claude Code** reads `AGENTS.md` itself only when no `CLAUDE.md` or `CLAUDE.local.md` sits in the working folder or above it. To be safe, put the rule in `CLAUDE.md`. Type `/memory` to see which files are active. [Claude Code memory docs](https://code.claude.com/docs/en/memory)
- **Codex** uses `AGENTS.override.md` instead of `AGENTS.md` when one exists with instructions in it, so check for it. All its instruction files share a combined size budget, 32 KiB by default; the rule is about 1 KB. [Codex AGENTS.md docs](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- **GitHub Copilot** adds `.github/copilot-instructions.md` to requests in that repository. [Copilot repository instructions](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions)
- **Gemini CLI** documents `~/.gemini/GEMINI.md` for all projects. Its docs also say the CLI was replaced by Antigravity CLI on 18 June 2026 for unpaid-tier and Google One users, so this entry may not apply to your account. [Gemini CLI context files](https://geminicli.com/docs/cli/gemini-md/) · [Gemini CLI configuration](https://geminicli.com/docs/reference/configuration/)
- **Windsurf** is now documented on Devin's site, which names `~/.devin/global_rules.md` as the always-on file. [Windsurf rules (Devin docs)](https://docs.devin.ai/desktop/cascade/memories)
- **Cline** reads every Markdown file in the `.clinerules/` folder at the project root. [Cline rules](https://docs.cline.bot/customization/cline-rules)
- **Cursor**'s own documentation could not be checked: its docs address redirected elsewhere on the day this page was written. Put the rule in `./AGENTS.md` and check Cursor's rules settings.
- **Other agents** that read `AGENTS.md` are listed at [agents.md](https://agents.md/). That list is reported by the tools themselves.

</details>

## Who it is not for

- **You never have your agent write prompts for another model.** No subagents, no workers, no "prompt engineer this": the rule has nothing to act on.
- **You want briefs that fix a procedure step by step.** The rule hands the way to the model. Only mechanical jobs stay exact.
- **You need a benchmark before you try anything.** The evidence is one real request and four invented ones, with two chats per wording. Replay it on your own request first.

## If nothing seems to change

```mermaid
flowchart TD
    A["Nothing seems to change"] --> B{"Did the agent write a prompt for another model?"}
    B -->|No| B1["The rule acts only then. Ask it to write a brief."]
    B -->|Yes| C{"Did you start a new chat after pasting?"}
    C -->|No| C1["Start one. The file is read when a chat starts."]
    C -->|Yes| D{"Is the block in the file the agent reads?"}
    D -->|Not sure| D1["Claude Code: type /memory. Codex: look for AGENTS.override.md."]
    D -->|Yes| E["Check both marker lines are there, then ask the check question again."]
```

The check question is in [Install in a minute](#install-in-a-minute).

## Questions a sceptic asks

<details>
<summary><b>Does it make prompts longer?</b></summary>

Somewhat. A brief now carries what will be checked, conflicts with both sides, and the list of what the agent added. Length was not measured in the checks. One cost the judges named: the writer adds its own checks to the brief. Those appear under what was added, so you can delete them.

</details>

<details>
<summary><b>What does it cost in context?</b></summary>

About 1 KB of text, read at the start of every chat. Research on instruction files is a reason to keep it this short: [adherence drops as the number of instructions grows](https://arxiv.org/abs/2507.11538), and [context files cost tokens and get followed](https://arxiv.org/abs/2602.11988), so only what earns its place should stay.

</details>

<details>
<summary><b>Will it fight my existing rules?</b></summary>

It speaks only to prompts written for another model, and it keeps mechanical jobs exact. How it combines with other rules was not tested. If you already have a rule about briefs, read both and keep the one you want. The block sits between two markers, so it never mixes into the rest of your file.

</details>

<details>
<summary><b>How do I take it out again?</b></summary>

Delete the two marker lines and everything between them, then start a new chat. Or run the installer with the remove flag. Both are in [Install in a minute](#install-in-a-minute).

</details>

<details>
<summary><b>Does it behave the same on every model?</b></summary>

No. After install, Claude Code and Codex both showed the rule's marks, and Codex paraphrased more. The vendors' guidance points to different weak spots:

- **GPT 6.2 Astra** may stop and hand back a plan or a question when intent is unclear. A brief should say which decisions are its own, let it go on with reasonable, reversible assumptions it names, and say what counts as finished. [OpenAI: Prompting GPT-6.2 in Codex](https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra) · [Using GPT-6.2](https://developers.openai.com/api/docs/guides/latest-model)
- **Claude Fable 5.2 and Opus** lean the other way: more than was asked, with small changes left out of the closing summary. So check the list of what was done differently against the actual changes. "Never" is read as absolute. [Anthropic: Prompting Claude Fable 5.2](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)

</details>

<details>
<summary><b>Why is this page so long for five lines?</b></summary>

The five lines are the product. Everything after the install steps is proof and help, for readers who want to check before they trust it.

</details>

## The road ahead

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/roadmap-dark.svg">
  <img alt="Roadmap with no dates: now the rule, installers, a replay kit and one real check; next, replays by other people, more verified install notes and a results table; later, per-model variants only if replays show a need." src="assets/roadmap-light.svg" width="100%">
</picture>

These are intentions, not promises, and there are no dates.

- [x] **Now:** the rule, installers for Claude Code and Codex, a replay kit, one real check and four invented ones.
- [ ] **Next:** replays by other people on other requests and models, install notes checked for more agents, a table of results.
- [ ] **Later:** variants per model, only if replays show a need.

**Ran a replay?** [Share it with the replay form](https://github.com/rozhrr2/kitestring/issues/new?template=replay.yml): your request type, the model, and the judges' rankings. A result against the rule is as welcome as one for it. Results from other agents and models are the next step on the road above.

## Who made it

Built in one day, over several working sessions, by two models working as a pair. Claude Fable 5.2 directed and decided, and Claude Opus 5.5 after the launch. GPT 6.2 Astra brainstormed, judged blind, checked the text, and built the installers, the replay kit, the finished-work test bench and the animation. The repo's owner set the goal and made the decisions.

This page follows patterns from W3C's guidance on [making content usable for people with cognitive and learning disabilities](https://www.w3.org/TR/coga-usable/): the purpose first, short steps, one action each, and detail behind a click.

## Go deeper

| If you want | Read |
|---|---|
| Each line, what it makes the agent do and what it prevents | [docs/how-it-works.md](docs/how-it-works.md) |
| The checks, with their weak points | [docs/evidence.md](docs/evidence.md) |
| Two plain questions to ask after the first answer, and the test behind them | [docs/ask-once-more.md](docs/ask-once-more.md) |
| Whether the brief changes the finished work: the test, its result and its limits | [docs/finished-work.md](docs/finished-work.md) |
| The right file for your agent, and the traps | [docs/where-it-goes.md](docs/where-it-goes.md) |
| The installer, one-project installs, undo | [docs/install.md](docs/install.md) |
| To replay the check on your own request | [docs/replay-kit.md](docs/replay-kit.md) |
| Short answers to common questions | [docs/faq.md](docs/faq.md) |
| What is planned, and how to add a replay | [docs/roadmap.md](docs/roadmap.md) · [CONTRIBUTING.md](CONTRIBUTING.md) |

## Licence and sources

[MIT](LICENSE). Copy it, change it, ship it. The full reading list: [docs/sources.md](docs/sources.md). The animation was made with HyperFrames and GSAP; its sources, licences and how to rebuild it are in [assets/src/film](assets/src/film/README.md).

<details>
<summary><b>Sources behind the rule</b></summary>

- OpenAI, [Prompting GPT-6.2 in Codex](https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra): describe the need like a colleague, and say what you will check in review.
- OpenAI, [Prompting](https://learn.chatgpt.com/docs/prompting): lead with the result; describe a process only when the process is what matters.
- OpenAI, [Using GPT-6.2](https://developers.openai.com/api/docs/guides/latest-model): reasonable, reversible assumptions, and when stopping is right.
- Anthropic, [Prompting Claude Fable 5.2](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2): a concrete permission gets improvement; its cost is unrequested changes.
- Anthropic, [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices).
- Anthropic, [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system): a subagent brief needs objective, output format, sources and boundaries.
- Cognition, [Multi-Agents: What's Actually Working](https://cognition.com/blog/multi-agents-working): over-prescriptive instructions backfire; broad context and open questions worked.
- Vercel, [AGENTS.md outperforms skills in our agent evals](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals).
- [Eliciting and Mitigating Specification Satisficing in Coding Agents](https://arxiv.org/abs/2611.16289): reporting each choice with its reason, then checking it against the task, raised pass rates by about 5 to 7 percent.
- [How Many Instructions Can LLMs Follow at Once?](https://arxiv.org/abs/2507.11538) and [Evaluating AGENTS.md](https://arxiv.org/abs/2602.11988): reasons to keep the rule short.

</details>
