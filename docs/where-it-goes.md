# Where the rule goes, agent by agent

**This page is for you if** you use something other than Claude Code or Codex, or you want to know why the rule lives in an always-loaded file. The answer first: paste the rule into the file your agent reads in every chat, then start a new chat.

For Claude Code and Codex, the [installer](install.md) does this for you. For anything else, use the copy-and-paste steps on that page, with the file from the table below.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/map-dark.svg">
  <img alt="Table of where to paste the five lines: ~/.claude/CLAUDE.md or ./CLAUDE.md for Claude Code, ~/.codex/AGENTS.md or ./AGENTS.md for Codex, .github/copilot-instructions.md for Copilot, ~/.gemini/GEMINI.md for Gemini CLI, ~/.devin/global_rules.md for Windsurf, .clinerules/ for Cline, and ./AGENTS.md for anything else." src="../assets/map-light.svg" width="100%">
</picture>

## The table, as text

`~` is your home folder. `./` is the top folder of a project. An empty cell means that path was not checked. It does not mean the file does not exist. Paths were read from each vendor's page on 1 December 2026.

| Agent (vendor page) | All your projects | One project |
| --- | --- | --- |
| [Claude Code](https://code.claude.com/docs/en/memory) | `~/.claude/CLAUDE.md` | `./CLAUDE.md` or `./.claude/CLAUDE.md` |
| [Codex](https://learn.chatgpt.com/docs/agent-configuration/agents-md) | `~/.codex/AGENTS.md` (the Codex home, `CODEX_HOME` if set) | `./AGENTS.md` |
| GitHub Copilot ([repository](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions), [CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-custom-instructions)) | CLI: `~/.copilot/copilot-instructions.md` | `.github/copilot-instructions.md` |
| [Gemini CLI](https://geminicli.com/docs/cli/gemini-md/) | `~/.gemini/GEMINI.md` | `GEMINI.md` in the project folder |
| [Windsurf](https://docs.devin.ai/desktop/cascade/memories) | `~/.devin/global_rules.md` | `.devin/global_rules.md`, or `./AGENTS.md` |
| [Cline](https://docs.cline.bot/customization/cline-rules) | `~/Documents/Cline/Rules/` (Windows: `Documents\Cline\Rules`) | `.clinerules/`, a folder: add a `.md` file |
| [Aider](https://aider.chat/docs/usage/conventions.html) | no auto-loaded file: see below | |
| Cursor | not verified: see below | `./AGENTS.md` |
| [Anything else that reads AGENTS.md](https://agents.md/) | | `./AGENTS.md` |

Aider has no instruction file that loads by itself. Save the rule as `CONVENTIONS.md`, then add `read: CONVENTIONS.md` to `.aider.conf.yml`. Whether Aider also reads `AGENTS.md` is unverified.

Cursor's own documentation could not be verified on 1 December 2026: its docs address redirected elsewhere. So the safe advice is: put the rule in `AGENTS.md`, and check Cursor's rules settings.

## Traps that cost people time

> [!WARNING]
> **Claude Code and `AGENTS.md`.** Claude Code reads `AGENTS.md` directly (version 2.1.277 or later) only when no `CLAUDE.md` or `CLAUDE.local.md` exists in the working folder or above. `.claude/CLAUDE.md` counts as a `CLAUDE.md`. `~/.claude/CLAUDE.md` and `.claude/rules/` do not count. If you already have a `CLAUDE.md`, your `AGENTS.md` can be silently skipped. Put the rule in `CLAUDE.md`, or put the single line `@AGENTS.md` in it. A setting named `claude-md-and-agents-md` loads both.

- **Codex has an override file.** If `AGENTS.override.md` exists in the Codex home, Codex uses it and ignores `AGENTS.md` at that level. At that level only the first non-empty file is used. Check that the override file is not there, or paste the rule into it.
- **Codex has a size budget.** The default is 32 KiB for all discovered files together. The rule is about 1 KB, far under it. The Codex docs moved from `developers.openai.com` to `learn.chatgpt.com`, so link the new address.
- **Windsurf paths changed.** Its docs now live at `docs.devin.ai`. Older tutorials that name `~/.codeium/windsurf/memories/global_rules.md` are out of date. If both a `.devin/global_rules.md` and a `.windsurf/global_rules.md` exist, only the `.devin` one loads.
- **Cursor is the one not verified.** See above.

<details>
<summary>Smaller notes for Copilot, Gemini CLI, Cline and Aider</summary>

- **Copilot.** The repository file `.github/copilot-instructions.md` is added to requests automatically. A single `AGENTS.md`, `CLAUDE.md` or `GEMINI.md` in the repository also works. Copilot CLI also reads `AGENTS.md` and `CLAUDE.md`. Setting `COPILOT_HOME` moves its user folder. The pages read do not state a user-level location for the editors (VS Code and the web), so that cell is empty.
- **Gemini CLI.** Its configuration page says Gemini CLI was replaced by Antigravity CLI on 18 June 2026 for unpaid-tier and Google One users. The paths above are still documented there. Check which tool your account uses before relying on them. To make Gemini CLI read `AGENTS.md`, list it under `context.fileName` in its settings file. Its docs show `{"context":{"fileName":["AGENTS.md","CONTEXT.md","GEMINI.md"]}}`. `GEMINI_CLI_HOME` moves the user folder.
- **Cline.** Files in `.clinerules/` or `.cline/rules/` without frontmatter are always active. It also reads `AGENTS.md` at the workspace root. A workspace rule beats a global one on conflict.
- **Aider.** The `read:` line also works for a file you pass at launch with `--read CONVENTIONS.md`, or in chat with `/read`.

</details>

## Why the always-loaded file

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/why-always-loaded-dark.svg">
  <img alt="Three places a rule could live: a skill went uncalled in 56% of cases in Vercel's evals, a hook sees a prompt written into a reply only afterwards, and an always-loaded index reached 100%, which is why Kitestring goes in the always-loaded file." src="../assets/why-always-loaded-light.svg" width="100%">
</picture>

A rule only helps if it is in front of the agent when it writes the prompt. Three places could hold it:

- **A skill** loads when the agent decides to call it. In Vercel's evals, a skill was never invoked in 56% of cases.
- **A hook** runs on events such as a tool call. A prompt the agent writes into its reply for you to paste is not a tool call, so a hook can read it only after it is written.
- **The always-loaded file** (`CLAUDE.md` or `AGENTS.md`) is read at the start of every chat. In the same evals, an always-loaded index reached 100%.

Two cautions. Vercel's tasks were framework-specific, so the numbers show a direction, not a measure of Kitestring. And the two figures measure different things, so read them side by side, not as one score. Source: [Vercel's write-up](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals).

The price is a little context in every chat. Research on instruction files finds they cost tokens and are followed, and that adherence drops as the number of instructions grows. That is a reason the rule is five lines. See the [reading list](sources.md).

## If it does not seem to work

Three checks, one line each:

1. **Right file?** The file must be one your agent reads in every chat, from the table above.
2. **New chat?** The agent reads the file when a chat starts. Start a fresh one.
3. **Rule intact?** Both marker comments and all five lines are there.

The one-minute test is on the [install page](install.md).

## Next

- [Install it](install.md)
- [How each line works](how-it-works.md)
- [Common questions](faq.md)
