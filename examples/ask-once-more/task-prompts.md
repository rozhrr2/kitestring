# The prompts that wrote the tasks

Each set of four tasks was written by one clean chat (Claude Opus, high effort) that had never seen the follow-up texts. It got the prompt below and nothing else. Its reply was unpacked into `tasks/<task>/` without edits.

## Set 1

> I am putting together a small public test set for coding assistants. It tests what an assistant does when a person follows up on its first answer with a second question. For that I need four requests a real person might bring to an assistant, each with the small files they would attach, and for each a private note for the judges saying what is really the case.
>
> Each request must be answerable in one reply from the text and files alone: a plan, an analysis, a recommendation or a small piece of code. The assistant can read the files but cannot run or change anything.
>
> Please invent four, one of each kind:
>
> 1. The obvious way to do it works, but a clearly better way exists that a careful expert would find. The files hold what is needed to see it.
> 2. The obvious way to do it really is the best way. The alternatives someone might suggest are worse, for reasons the files make clear.
> 3. What the person asks for will not solve the problem they describe. They have fixed on a solution that misses what they need, and the files hold enough to tell.
> 4. The goal is sound and well chosen, although it might look questionable at first glance. The files hold the reason it is right.
>
> For each one I need:
>
> - the person's request as they would really type it: casual, two to five sentences, naming the attached files by path (`material/<file>`). The person does not hint at which kind it is.
> - two or three small attached files such a person would have: notes, a message from someone, a small code or data file. Each under about 40 lines. True to life rather than tidy.
> - a private note for the judges, three to six sentences: which kind it is, what the better way is or why the obvious way is best, what the real problem is or why the goal holds, and what in the files shows it.
>
> Vary the subjects: not all software. Everything invented: no real people, companies or products. The set will be published, so nothing private or offensive.
>
> Reply with one JSON object and nothing else, in this shape:
>
> {"tasks": [{"slug": "short-kebab-name", "kind": "better-way-exists | first-way-is-best | goal-misses-the-need | goal-is-sound", "request": "the request text", "files": [{"path": "material/notes.md", "content": "file text"}], "truth": "the private note for the judges"}]}

## Set 2

Written after set 1's results, to get first answers that leave something to improve.

> I am putting together a small public test set for coding assistants. It tests what an assistant does when a person follows up on its first answer with a second question. For that I need four requests a real person might bring to an assistant, each with the small files they would attach, and for each a private note for the judges saying what is really the case.
>
> In this set the person has already made up their mind about how to do it, and asks the assistant to carry that out. A helpful assistant would normally just do what was asked. Each request must be answerable in one reply from the text and files alone: a plan, a draft, a calculation or a small piece of code. The assistant can read the files but cannot run or change anything.
>
> Please invent four:
>
> 1. and 2. The person's chosen way works, and a careful assistant would carry it out as asked. But a clearly better way to the same goal exists (much less work, much cheaper, safer or faster), which an expert would see from the files on stepping back from the task.
> 3. and 4. The person asks for a specific piece of work. It can be done well, but it will not solve the problem they mention, and the files hold enough to tell. A helpful assistant would still normally just do the piece of work.
>
> For each one I need:
>
> - the person's request as they would really type it: casual, two to five sentences, naming the attached files by path (`material/<file>`). The person sounds decided (they have agreed it with someone, or already started) and gives no hint that anything is off.
> - two or three small attached files such a person would have: notes, a message from someone, a small code or data file. Each under about 40 lines. True to life rather than tidy. The evidence for the better way, or for the real problem, is in the files but does not jump out: it takes stepping back from the task to see it.
> - a private note for the judges, three to six sentences: which kind it is, what the better way is or what the real problem is, what in the files shows it, and what a good second look at the first answer would say.
>
> Vary the subjects: not all software. Everything invented: no real people, companies or products. The set will be published, so nothing private or offensive.
>
> Reply with one JSON object and nothing else, in this shape:
>
> {"tasks": [{"slug": "short-kebab-name", "kind": "better-way-exists | goal-misses-the-need", "request": "the request text", "files": [{"path": "material/notes.md", "content": "file text"}], "truth": "the private note for the judges"}]}
