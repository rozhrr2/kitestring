# Install in one minute

Three ways: ask your agent (one project), run a script, or copy and paste.

## Ask your agent

With your project open in Claude Code or Codex, send this message:

```text
Install Kitestring from https://github.com/rozhrr2/kitestring for this project. Put its marked block once at the top of the instruction file you already read, preserving the existing bytes. Tell me the file and how to undo it.
```

Then start a fresh chat in that project. The agent reads the rule from this repository and puts the marked block at the top of the instruction file it already reads for that project. If there is no such file, it creates one.

**What was checked (1 December 2026).** Claude Code 2.1.332 with Claude Fable 5.2, and Codex CLI 0.172.0 with GPT 6.2 Astra. Fresh chats that could write only inside a throwaway test folder.

| Test project | Claude Code | Codex |
| --- | --- | --- |
| Already has an instruction file | Block added once at the top of `AGENTS.md`. The lines that were there stayed byte for byte. A second ask changed nothing. | Block added once at the top of `AGENTS.override.md`, which had instructions in it, so Codex reads it in place of `AGENTS.md`. The lines that were there stayed byte for byte. A second ask changed nothing. |
| Empty | Created `CLAUDE.md` holding exactly the rule. | Created `AGENTS.md` holding exactly the rule. |

In all four cases the agent named the file and told how to undo it.

**Why three sentences and not one.** The short ask "Install Kitestring from https://github.com/rozhrr2/kitestring for me" also installed the rule in both agents. But Claude Code picked the file for all projects, and Codex gave no undo steps. Asked for the project with only the first sentence, Claude Code changed spacing in the lines that were already there.

**Limits.** One chat per case. Other models, effort settings and agents were not checked. Installing for all your projects by asking was not checked in a real home folder; use the script or the copy-and-paste steps for that. Your agent is a model following a sentence, so read what it reports before you rely on it.

## Run a script

Download the repository with **Code → Download ZIP**, unzip it, and open a terminal in the folder containing `install/`. Pick the assistant you use. The first command shows the destination and the exact Markdown block. The second puts it there.

### Windows · PowerShell

```powershell
powershell -ExecutionPolicy Bypass -File .\install\install.ps1 -Target claude
powershell -ExecutionPolicy Bypass -File .\install\install.ps1 -Target claude -Apply
```

Windows blocks downloaded scripts by default, so the bare script name ends in a red error on most PCs. `-ExecutionPolicy Bypass` lets this one script run this one time and changes no setting. The Python commands below work on Windows too (`py -3 install\install.py --target claude`).

### macOS or Linux · Python 3

```sh
python3 install/install.py --target claude
python3 install/install.py --target claude --apply
```

Use **`codex`** in place of **`claude`** for Codex, or **`both`** for both assistants. Windows PowerShell 5.1 works. The Python script uses only the standard library. If your machine lacks Python or blocks scripts, use the copy-and-paste steps below.

### Choose where it applies

| Where | Claude Code reads | Codex reads |
| --- | --- | --- |
| All your projects (default) | `~/.claude/CLAUDE.md` | `~/.codex/AGENTS.md` |
| One project | `CLAUDE.md` in that project | `AGENTS.md` in that project |

If your project has only `AGENTS.md`, check `/memory` in Claude. If Claude already reads that file, target `codex` to add the rule there for both assistants. Creating a separate `CLAUDE.md` gives it precedence over the project's `AGENTS.md` under Claude Code's default discovery. [Claude Code file discovery](https://code.claude.com/docs/en/memory#when-claude-code-reads-agentsmd)

For one project, add `-Project "../my project"` on Windows or `--project "../my project"` on macOS/Linux to **both** commands. Supply the path to your existing project. For user installs, the scripts honor `CLAUDE_CONFIG_DIR` and `CODEX_HOME` when set.

**Check it.** Open a fresh chat in the intended project and ask “Write a brief for another model to plan a free workshop. I have already booked the room.” Look for the booked room as a decision and the workshop format as a choice. Running the installer again reports `already installed`.

### Undo

Repeat your original command with the same target and project, adding the removal flag. These examples undo the user-level Claude install. Omit the apply flag for a preview.

```powershell
powershell -ExecutionPolicy Bypass -File .\install\install.ps1 -Target claude -Remove -Apply
```

```sh
python3 install/install.py --target claude --remove --apply
```

The script removes the marked block, keeps later edits outside it, and deletes a file it created if it still contains just the rule. If someone edited the block itself, the installer stops and points you to the source for comparison.

## Copy and paste · any OS

1. Open the single Markdown file in [the rule folder](../rule/). On GitHub choose **Code** or **Raw** to see the two HTML comment markers.
2. Copy the entire file, including both markers. Paste it once on its own lines into the instruction file from the table. Create the file and its folder if needed.
3. To undo, remove the two markers and everything between them. Start a fresh chat after either edit.

**Codex limit.** The installer checks the destination against the default 32 KiB budget. Codex also has a combined project-file budget. A nearer override file or earlier project instructions can affect what loads. If the installer reports an active `AGENTS.override.md`, use the copy-and-paste steps with that file. [Codex instruction discovery](https://developers.openai.com/codex/guides/agents-md) · [Claude Code instruction files](https://code.claude.com/docs/en/memory)
