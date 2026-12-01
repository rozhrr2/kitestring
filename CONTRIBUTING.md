# Contributing

**The contribution this project wants most is a replay on your own request**, shared with its scenario and its limits. One request and one writer model is a small base. A replay by someone else is what makes it bigger. A result that goes against the rule is as welcome as one that supports it.

## Share a replay

1. Run the [replay kit](docs/replay-kit.md) on a request you really made.
2. Remove private details from the title, request summary and quotes. The issue will be public. [Share your result with the replay form](https://github.com/rozhrr2/kitestring/issues/new?template=replay.yml).
3. If you prefer a pull request, add a folder under `examples/`, laid out like [the plant shop demo](examples/plant-shop-newsletter/). You can use this outline for a pull request or a blank issue.

```markdown
**Request:** what it asked for, in a line (or the request itself, if you can share it)
**Model and effort:** the writer, and the effort setting
**Chats:** how many wordings, how many fresh chats each
**Judges:** who or what ranked, and whether blind
**Result:** ranks and Recognise / Room scores, per wording
**What the replies showed that the table does not:** quotes with their source
**Limits:** one request? how many runs? anything the judges could have seen?
```

Share only what you are willing to publish. Your request, files and replies may carry private details.

## Other useful changes

- **Install notes for another agent.** Give the file path, the vendor page, and the date you read it. See [Where the rule goes](docs/where-it-goes.md).
- **A correction.** If a number, quote or link on a page is wrong, open an issue with the page and the line.
- **A change to the rule.** The rule is five lines on purpose ([why](docs/sources.md)). A change needs a replay that shows it helps, and a note on what it costs.

## Before a pull request

- Run the offline tests: `python3 -B -m unittest discover -s tests -v`.
- Keep pages short, with the answer first. Claims need a source on the [reading list](docs/sources.md), a file in this repo, or a replay.
- Contributions are under the repo's MIT licence ([LICENSE](LICENSE)).
