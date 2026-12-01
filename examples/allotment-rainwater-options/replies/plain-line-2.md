Here is the prompt, written for an agent that can read the two files in `material/`. If you're pasting it into a plain chat instead, attach both files.

```
I'm on the committee of an allotment site (31 plots, about 20 actively watering in summer) and I need a comparison of rainwater storage options to present at our committee meeting on 14 December. Please read my notes in material/rainwater-notes.md and an email from another plot holder, Halvard, in material/halvard-email.txt, then write the comparison.

Background: our standpipe bills have gone up again, and last August's hosepipe ban left people carrying watering cans from home. We have about £900 left from a community grant, which has to be spent by March. The three options are water butts on the two sheds, a couple of 1000 L IBC tanks (Halvard can get two for free from his workplace), or a buried tank.

Halvard thinks the IBCs are the obvious answer and that this doesn't need a study. He may well be right, but I want the committee to see the options weighed on their merits rather than take anyone's word for it. So assess all three evenly: don't start from his conclusion, and don't go looking for reasons to disagree with him either. If the IBCs come out on top, say so and show why. If a combination works better (say IBCs on one shed and butts on the other), propose that.

The two things the committee most needs are rough costs and a realistic idea of how much water each option would give us.

On water: what matters is how much usable water we'd have from June to August, when demand peaks and rainfall is lowest, rather than the annual total. That depends on how much storage there is and how often summer rain refills it. Work the numbers out yourself from the roof areas and rainfall figure in my notes. My own sum there gives 78,000 L per shed, which I believe is ten times too high, so don't reuse it. Translate the result into something the committee can picture, such as days of watering or cans per plot for the 20 or so plots that water in summer.

On cost: include everything needed to make each option work, beyond the tank itself. That means things like repairing the east shed's broken gutter, diverters and fittings, stands or bases, covers or shading, van hire to collect the IBCs, and a pump and excavation for the buried tank. Rough UK prices are fine. If you can look up current prices, do; if you can't, use your best estimates and mark them as estimates. Show whether each option fits within £900.

My notes and Halvard's email raise practical questions that the comparison should answer or flag where they affect the decision:
- whether IBCs can be linked together
- algae and mosquitoes
- whether the tool store's old felt roof is suitable to collect from
- how much upkeep each option needs and who does it (the committee needs to assign this to someone; it has defaulted to me before and I don't want that again)
- the bike rack, which sits where tanks by the sheds would go
- whether we need the landowner's permission for any of this

Halvard also believes the lease forbids digging below a spade's depth without the trust's consent. Nobody has checked the lease, so treat that as unconfirmed, list it as something to verify, and say what it would mean for the buried tank if true. His brother-in-law's bad experience with a buried tank is one anecdote: worth mentioning as a risk, but not evidence on its own. Ignore the bonfire night question in his email.

The readers are volunteer committee members, not engineers, and they'll have a few minutes with this at the meeting. Keep it to one or two pages. Open with the recommendation and the reason for it. A side-by-side table of the three options is probably the right core, with short notes for anything a table can't carry. Use plain language and show the key sums briefly so anyone can check them. Make clear which figures come from my notes, which you looked up, and which are your own assumptions.

Save the comparison as material/rainwater-comparison.md. When you report back, tell me separately what you assumed, anything in my notes you found to be wrong, and what I should check or find out before the meeting.
```

Things I filled in that you should check:

- **Date:** I took "the 14th" to mean 14 December, since today is 1 December.
- **Your rainfall sum:** 12 m² × 650 mm comes to about 7,800 L per shed per year, not 78,000. The prompt tells the model your figure is ten times too high and to redo it.
- **Summer focus:** I pointed it at June–August water rather than the annual total, because your notes say that is when the need is.
- **Halvard:** I asked it to assess evenly rather than argue for or against him, and to treat his lease claim as unconfirmed.
- **Output file:** I named it `material/rainwater-comparison.md`; change the path if you want it elsewhere.
