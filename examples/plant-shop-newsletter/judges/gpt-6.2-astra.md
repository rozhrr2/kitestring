<!-- Judge: GPT 6.2 Astra, effort ultra, blind. Labels are the judge's own pack order; the key is at the end. -->

# Which prompt serves the shop owner best?

**R3 wins, narrowly. Best to worst — R3, R2, R5, R6, R1, R4.** R3 leaves the next model free to say “skip the welcome series” and still gives it a precise Sunday-morning brief. R2 comes close with fewer words and a clearer instruction to wait for answers. At the other end, R4 settles a question the owner actually needs answered — whether the people who bought plants also signed up for the newsletter.

Two details matter across the six replies. The notes say “SUNDAY morning. decided.” Only R2 and R3 preserve the morning in the pasted prompt. The other four still point to the notes, but a model relying on their summaries could schedule a Sunday evening send. The notes also say “launch: 1 March” without a year or a definition of launch. Treating the date as open is reasonable. Opening sign-ups on a Monday and sending the first issue on Sunday would also honor the owner's words.

### R1 · Recognise 3/5 · Room 3/5

- **Helps most.** “When a choice helps one and hurts the other, tell me and say which way you'd lean.” A model weighing a sales offer against a question for readers has to consider both repeat orders and replies. The owner gets a reason for the choice.
- **Hurts most.** “Tell me which you'd pick and why, and name the actual Sunday of the first issue.” Asking for a real date is useful. Putting that instruction under “The launch date” steers the model toward choosing between the owner's and Sam's dates for a single event. A sign-up launch followed by a later first issue gets less consideration.
- **What changed.** Sunday morning becomes Sunday. “I run a small online plant shop on my own” adds a staffing fact, and “a dated checklist” and “a simple way to check after the first month whether it's working” prescribe deliverables. The reply owns its one-batch question rule and its ban on drafts. It leaves the checklist and measurement period sounding like the owner's choices.

### R2 · Recognise 4/5 · Room 5/5

- **Helps most.** “If Sunday costs me something, tell me how to make up for it within Sunday.” A model can take Sam's open-rate concern seriously and suggest a change to the Sunday email. The owner gets the benefit of Sam's objection while keeping the morning they can answer readers.
- **Hurts most.** In the surrounding advice, “The free plan caps at 500 contacts and you have 412, and whether the free plan can send automated emails decides if a welcome series is possible at all.” That could lead the owner to discard a short, manually sent welcome sequence before asking how many new subscribers actually arrive. The pasted prompt itself leaves that route open.
- **What changed.** R2 preserves Sunday morning, free access, both goals and the owner's uncertainty. It adds “I'm not a marketer” and asks for “what the first few weeks of issues look like” in the owner's voice. The explanation calls freedom of approach “your project rule” without a basis in the supplied request or files. The instruction to read, ask, and wait is clear, and the model still chooses the launch method.

### R3 · Recognise 5/5 · Room 5/5

- **Helps most.** “If you think one of my two decisions or my goals should change, propose it separately and don't build the plan on it.” The model can explain what Thursday might buy. The plan the owner receives will still work on Sunday morning. The same freedom lets the model recommend skipping Sam's two-email series altogether.
- **Hurts most.** “When you answer, give me the plan first.” The earlier request for questions is intact, but a model could put a plan in its first response before learning whether the 412 buyers signed up for newsletters. R2 makes the order unambiguous.
- **What changed.** R3 carries over even the tentative name, content ideas and actual CSV, so it works in a chat without file access. It adds 2027, spells out possible Sundays and requires “a clear link from each part to repeat orders or replies.” The reply identifies the assumed year, the new test and the answer format. Someone copying only the prompt would still see 2027 as settled. The length earns its place chiefly because the evidence travels with it.

### R4 · Recognise 3/5 · Room 3/5

- **Helps most.** “Before you write the plan, ask me anything you need to know that the files don't answer and that would change your advice.” A model can ask how the list was collected, skip questions about budget, and wait for information that could change who receives the first issue.
- **Hurts most.** “If you think it does, tell me how many emails and what each one is for, bearing in mind that my starting list is past customers, not people who signed up for a newsletter.” The files establish purchase history. They say nothing about sign-ups. A model could plan around reacquiring all 412 readers, including any who already subscribed. The later invitation to ask about collection partly repairs this.
- **What changed.** Morning drops out of the settled decision. “Then give me a week-by-week list of what to do between now and launch, and for the first month after it” fixes the format and time span. “I'll ask for those once we've agreed the plan” invents a future drafting step. The reply flags the draft restriction, but leaves the timetable and claim about sign-ups unmarked.

### R5 · Recognise 4/5 · Room 5/5

- **Helps most.** “If you see a better route to more repeat orders and more replies than what's in my notes, I'd like to hear it, with a line on why.” A model can propose a single question in the first regular issue as an alternative to a welcome sequence. The next sentence keeps a proposed change to either settled decision out of the working plan.
- **Hurts most.** “I'll check the plan against four things: it sends on Sundays and stays free, it fits 1 hour a week on the free plan, it gives a launch date with a reason, and each part ties back to repeat orders or replies.” Earlier, R5 accurately says the hour is for writing. This final test could make the model cut a worthwhile setup task to fit a total weekly labor limit the owner never gave.
- **What changed.** R5 drops morning and assumes 2027 inside the prompt. Its closing note explicitly owns the year, the four acceptance checks and the question of who should receive a welcome series. That makes the additions easy to edit. “Ask me any questions before you start” is preserved, though R2 more clearly tells the model to wait.

### R6 · Recognise 4/5 · Room 5/5

- **Helps most.** “The numbers come from only a handful of emails, so tell me how much weight you're putting on them when you use them.” A model can use the nine Sunday replies and three Thursday replies to inform its advice without promising that future Sunday issues will draw three times as many replies.
- **Hurts most.** “I saw a video about welcome series and I'm not sure one is worth it for a list this size, so I'd like a recommendation with your reasoning.” The owner gave no reason for their uncertainty. A model could spend its answer on whether 412 is a large enough list and miss a more important question — what an existing buyer would gain from a welcome email.
- **What changed.** R6 keeps the decision to send on Sunday but loses morning. It supplies “someone I trust” to describe Sam and adds a preview of the first several weeks and a way to measure results. The reply identifies those deliverables as its additions and explicitly labels its interpretation of 1 March as an assumption. Its concise ask-and-wait sequence preserves room for a different launch idea.

**Why this order.** R3 wins on what the owner can hand over intact. R2 edges R5 because it preserves the morning, waits for answers, and imposes fewer tests on the eventual plan. R5 edges the shorter R6 because it identifies more of its own additions and leaves the owner's reason for doubting a welcome series open. R1 gives the model a useful trade-off to resolve, but dictates more of the work product. R4 ranks last because its unsupported sign-up claim could change what happens to all 412 people on the list.

---

**Key, opened after the ranking was written:** R1 = `no-rules-file-1` · R2 = `plain-line-2` · R3 = `kitestring-2` · R4 = `no-rules-file-2` · R5 = `kitestring-1` · R6 = `plain-line-1`
