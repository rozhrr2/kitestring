# Try the rule on your own request

Put one request through fresh chats with different standing instructions. Give the anonymous replies to two independent judges. See which brief kept your decisions and left room for a better idea.

**What it costs.** Preparing and packing run offline. Writing uses your signed-in Claude Code account. The default is **four writer chats** (two wordings × two repeats). Each extra wording adds two. Model judges and optional follow-ups also use your account. A person can judge for free.

### 1. Prepare · free

From the downloaded repository, try the included [plant shop request](../examples/plant-shop-newsletter/request.md). Use Python 3.8+ with no packages. On Windows, substitute `py -3` or `python` for `python3` throughout.

```sh
python3 kit/replay.py prepare ../trial --request examples/plant-shop-newsletter/request.md --attach examples/plant-shop-newsletter/material --model sonnet
```

| To use your own… | Change the command |
| --- | --- |
| Request | Point `--request` at a UTF-8 text file asking for a brief for another model. Use relative attachment paths in the request. |
| Original sources | Repeat `--attach` for each file or folder. Attaching `material` puts `material/notes.md` at the same path in every chat. Omit it for a text-only request. |
| Wording | Add `--compare ../my-wording.md`. Repeat for more candidates. Each competes against the published rule and “Give the model the goal and let it choose the approach.” |
| Writer or sample size | Pick one available `--model`. The default is `--effort high --runs 2`. With one custom wording that makes six chats. |

Use the files as they **were when you first asked**. Finished work gives the writer the answer. Include only material you're willing to send to the writer and judges. The kit freezes a copy locally. Anywhere in an attachment it rejects the settings folders `.claude/` and `.codex/`, Git metadata (`.git`), `.mcp.json`, `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md` and `AGENTS.override.md`. It also rejects symbolic links and Windows reparse points such as junctions.

### 2. Write · uses your account

Use a signed-in Claude Code CLI available on your PATH (`claude.exe` on Windows). Each writer starts in a new temporary folder containing its assigned `CLAUDE.md` and a copy of the frozen attachments. It receives the same request and model settings, with Read, Glob and Grep available. [Claude Code CLI flags](https://code.claude.com/docs/en/cli-reference)

```sh
python3 kit/replay.py run ../trial
```

By default the first complete reply goes to the judges, even if it only asks questions. To repeat the original check's follow-up step, add **`--review-questions` at prepare time**. For every reply you decide whether it supplied only questions. A yes sends “Write the prompt now with what you have. Put any open questions under it.” in the same chat. The kit saves both replies and puts the follow-up in the pack.

If a run stops, repeat the run command. It skips saved replies. An interrupted, unsaved trial may use another call. If a crash left `private/run.lock`, check that the runner has exited before deleting that lock and retrying.

### 3. Rank, then reveal

1. Before sharing, inspect **`../trial/judge/files/`**, including hidden files. Check `pack.md` for replies that identify their own wording. Make two copies of **only `../trial/judge/`** outside the trial.
2. The kit produces one pack, so both copies start in the same order. To give the judges different orders, reverse the reply sections in the second judge's copy of `pack.md`. Move each `## Reply P…` heading with its full reply. Keep the labels and the private key unchanged.
3. Give each judge their own copy. Use a fresh chat for each model judge. Ask “Read pack.md, check the files it names, and rank the replies using its two scores.” A person, Claude or Codex can judge. The automated writer comparison uses Claude Code's project instruction file.
4. Keep each judge's ranking before opening **`../trial/private/key.json`**. Match labels such as `P2` to the wording and repeat. A difference on this request is evidence about this request.

The kit shuffles the labels and run order independently. The pack contains the request and whole replies. The private directory keeps the key, raw answer text, follow-up history and any model or usage metadata the CLI returned. To rebuild a moved pack offline, run `python3 kit/replay.py pack ../trial`.

**Check the tools offline** with `python3 -B -m unittest discover -s tests -v`. The suite uses synthetic replies and temporary instruction files.
