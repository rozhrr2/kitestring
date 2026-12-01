Here's the prompt, written to be pasted into a model that can read your `material/` folder. I read both files first so it could name the things that matter.

```
I need a one-to-two page comparison of rainwater storage options for our allotment site, to show the committee when it meets on 14 December. Please read material/rainwater-notes.md (my notes) and material/halvard-email.txt (an email from Halvard, who has offered to source the IBC tanks) before starting. Everything I know is in those two files.

Background. Standpipe bills keep rising, and last August's hosepipe ban left people carrying cans from home, so we want to store rain for summer. We have about £900 left from a community grant, which has to be spent by March. The three options on the table are water butts on the two sheds, a pair of 1,000 L IBC tanks, or a buried tank. If a combination comes out better than any single option, say so.

Who reads it. The committee are volunteer plot holders, not engineers. They'll read it once on paper at the meeting and need to come away able to decide: which option, what it costs, and what has to be checked first. Halvard thinks the IBCs are the obvious answer and that no study is needed. Halvard may well be right and will probably see the document, so it should be a fair look at all three options, not a case for or against anyone. If IBCs win, I want the numbers to show why; if they don't, the same applies. Halvard's email also contains real information (the free tanks, a possible lease restriction on digging, the bike rack), so use it as evidence, and weigh the brother-in-law story as one anecdote.

What matters most is how much water we'd actually get. Annual roof yield is the easy figure and the misleading one. We need water in June to August, when it rains least, so what each option really gives us is what it holds going into summer plus what summer rain refills, set against what about 20 active plots use in a dry spell. Express each option in terms the committee can picture, such as weeks of watering or cans per plot, and state honestly how much of our standpipe use it would replace. If the answer is "a small fraction", say that plainly. My own sum in the notes looks out by a factor of ten (12 m² × 650 mm should be about 7,800 L per shed per year, not 78,000), so redo it from scratch, allow for losses, and show the working briefly enough that someone can check it. The 650 mm is an annual figure from our local weather station. I don't have the monthly split, so use a reasonable assumption for it and say that you did.

Costs. Rough is fine, in pounds, but cost the whole job and not just the container: the broken gutter on the east shed, diverters and fittings, bases or stands, linking kit, shading, van hire, pump, excavation, and whatever else each option really needs. Look up current UK prices if you can. Where you can't, estimate and mark the figure as an estimate. Show clearly whether each option fits within £900.

Open questions. My notes list questions I couldn't answer: linking IBCs, landowner permission, mosquitoes, and who does maintenance. Answer the ones that can be answered. Nobody has a copy of the lease to hand, so treat permission as a check someone must do before money is spent, and don't guess at what the lease says. For maintenance, say in plain terms what each option needs each year, so the committee can decide who takes it on.

Output. Write the document to rainwater-comparison.md. Keep it to one or two printed pages: a comparison the committee can take in at a glance (a table suits the option-by-option figures), a recommendation with the reasoning behind it, and a short list of what needs checking or deciding before money is spent. Use plain language and explain any technical term you need. Leave out anything unrelated to water, such as the bonfire night question in the email.

In your reply to me, separately from the document, tell me which figures you looked up, which you estimated, and anything in my notes or Halvard's email that you think is wrong or couldn't confirm.
```

Things I filled in that you should check:

- **The date:** I assumed "the 14th" means 14 December.
- **Your roof sum:** your notes asked for a double check, and 12 m² × 650 mm comes to about 7,800 L per shed, not 78,000. I put the corrected figure in the prompt so the model redoes it instead of inheriting the slip.
- **Summer focus:** I told it to judge each option on what it delivers in June to August, not on annual yield. That is my steer, based on your note that the need is mostly then.
- **Halvard:** I described Halvard as the person sourcing the IBCs and said they would probably see the document. Change that if it's wrong.
- **Output file:** I named it `rainwater-comparison.md`; rename it if you want it elsewhere.

If the model you use can't search the web, every cost will come back as an estimate. In that case, sanity-check the buried tank figure yourself before the meeting.
