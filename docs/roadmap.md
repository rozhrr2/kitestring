# Roadmap

**This page is for you if** you want to know what is here, what comes next, and how to move it along. These are intentions, not promises. There are no dates.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/roadmap-dark.svg">
  <img alt="Roadmap with no dates: now the rule, installers, a replay kit and one real check; next, replays by other people, more verified install notes and a results table; later, per-model variants only if replays show a need." src="../assets/roadmap-light.svg" width="100%">
</picture>

## Now: in the repo

- [x] The rule: five lines, about 1 KB ([`rule/kitestring.md`](../rule/kitestring.md))
- [x] Installers for Claude Code and Codex, with an undo ([Install](install.md))
- [x] A replay kit for your own request ([Replay kit](replay-kit.md))
- [x] One real check, and a public demo with every file ([Evidence](evidence.md))

## Next: what we would like

- [ ] **Replays by other people**, on other requests and other models. One request and one writer model is a small base.
- [ ] **Install notes verified for more agents.** Cursor's own rules page could not be verified on 1 December 2026, and Gemini CLI's entry needs care ([Where the rule goes](where-it-goes.md)).
- [ ] **A table of results** from the replays people share, so a reader can see where the rule helped and where it did not.
- [ ] **A fresh ranking of the current text.** The judges ranked the wording before two small fixes. The fixed text was replayed and read, not ranked again.

## Later: only if needed

- [ ] **Variants per model**, only if replays show a need. Today the rule is the same for every model. The vendors' notes for GPT 6.2 Astra and Claude are in [How it works](how-it-works.md#notes-per-model).

## What we are not planning

- **More lines.** The rule is five lines on purpose. Research finds that adherence drops as the number of instructions grows, and that instruction files cost tokens ([reading list](sources.md)). A line would need a replay that shows it earns its place.
- **A framework or a prompt library.** The rule is text in one file.

## Add a replay of your own

A replay on a request of yours is the most useful thing you can add. It takes six steps:

1. Pick a request you really made, with its files as they were when you first asked.
2. Decide what you are willing to share. The judges see the request and the files.
3. Run the [replay kit](replay-kit.md). The default is four writer chats.
4. Have two judges rank the replies blind, then open the key.
5. Write down the scenario: the request in a line, the model and effort, how many chats, who judged.
6. Write down the limits, the way [Evidence](evidence.md) does. Then share it, as [Contributing](../CONTRIBUTING.md) describes.

A result that goes against the rule is as welcome as one that supports it.
