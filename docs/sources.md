# Reading list

**This page is for you if** you want to check what the rule stands on. Each source gets one line on what it says and one on how it shaped the rule. The summaries are paraphrases. Read the source for the full text. Vendor pages were read on 1 December 2026, and vendors change their pages.

## What the model vendors say about briefs

| Source | What it says | How it shaped the rule |
| --- | --- | --- |
| [OpenAI, "Prompting GPT-6.2 in Codex"](https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra) | Describe the need like a colleague, and say what you will check in review. | Line 1 puts the goal first in your words, then what will be checked. |
| [OpenAI, "Prompting"](https://learn.chatgpt.com/docs/prompting) | Lead with the result. Describe a process only when the process is what matters. | Lines 1 and 3 lead with the goal and leave the process open. Line 5 is the exception, where the process matters. |
| [OpenAI, "Using GPT-6.2"](https://developers.openai.com/api/docs/guides/latest-model) | Make reasonable, reversible assumptions. Know when stopping is right. | Line 4 asks for assumptions to be named. The Astra note in [How it works](how-it-works.md#notes-per-model) comes from here. |
| [Anthropic, "Prompting Claude Fable 5.2"](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2) | A concrete permission gets improvement. Its cost is unrequested changes. "Never" is absolute. | Line 3 gives the permission in words. Changes to the goal are proposed, not done. Line 4 asks for departures. The Claude note comes from here. |
| [Anthropic, prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) | The index to Anthropic's prompting guides. | Linked so the Claude advice can be checked against the current versions. |

## What others found about multi-agent briefs

| Source | What it says | How it shaped the rule |
| --- | --- | --- |
| [Cognition, "Multi-Agents: What's Actually Working"](https://cognition.com/blog/multi-agents-working) | Over-prescriptive instructions backfire. Broad context and open questions worked. | Lines 2 and 3 pass on the context and leave the way open. |
| [Anthropic, "How we built our multi-agent research system"](https://www.anthropic.com/engineering/multi-agent-research-system) | A subagent's brief needs an objective, an output format, sources and boundaries. | Lines 1, 2 and 4 cover goal, named material and the answer's form. Held decisions are the boundaries. |
| ["Eliciting and Mitigating Specification Satisficing in Coding Agents"](https://arxiv.org/abs/2611.16289) | Reporting each choice with its reason, then checking it against the task, raised pass rates by about 5 to 7 percent. | Line 4 asks for what was done differently and what was assumed. Line 2's "who decided it?" is the same check. |

## Why five lines, in an always-loaded file

| Source | What it says | How it shaped the rule |
| --- | --- | --- |
| [Vercel, "AGENTS.md outperforms skills in our agent evals"](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) | A skill was never invoked in 56% of cases. An always-loaded index reached 100%. Their tasks were framework-specific. | The rule sits in the always-loaded file ([why](where-it-goes.md#why-the-always-loaded-file)). |
| ["How Many Instructions Can LLMs Follow at Once?"](https://arxiv.org/abs/2507.11538) | Adherence drops as the number of instructions grows. | A reason to keep the rule to five lines. |
| ["Evaluating AGENTS.md"](https://arxiv.org/abs/2602.11988) | Context files cost tokens and are followed. | A reason to keep only what earns its place. |

## Where the rule goes

- [Claude Code docs: memory](https://code.claude.com/docs/en/memory) for `CLAUDE.md` and how it loads.
- [Codex docs: AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md) for `AGENTS.md` and its limits.

The pages for the other agents are linked in [Where the rule goes](where-it-goes.md).

## Behind how these pages are written

| Source | What it says | How it shaped the pages |
| --- | --- | --- |
| [W3C, "Making Content Usable for People with Cognitive and Learning Disabilities"](https://www.w3.org/TR/coga-usable/) | Patterns such as making the purpose clear, keeping text succinct, separating each instruction and giving step-by-step instructions. | Each page says what it is for in its first lines. Steps are one action each. |
| [Nielsen Norman Group, "How Users Read on the Web"](https://www.nngroup.com/articles/how-users-read-on-the-web/) | Most users scan. Concise, scannable, neutral text did better, and promotional language hurt credibility. | Short paragraphs, plain headings, and no superlatives. |

These pages follow those patterns. They do not claim to be proven for ADHD, because no evidence for that was found.

## Next

- [How each line works](how-it-works.md)
- [Evidence and its limits](evidence.md)
