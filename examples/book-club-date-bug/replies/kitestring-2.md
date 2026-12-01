Here's the brief. I read all three files first; the diagnosis in it comes from reading `site.js`, not from running anything.

```markdown
# Fix the meeting dates on the book club site

## Goal
The meetings on the book club site "show up as the wrong day" for some members.
Fix that, and keep the site what it is: a tiny vanilla JS site.

Wren's report: the site says the next meeting is Tuesday December 8, the group
chat says Wednesday the 9th. The 9th is right.

What will be checked when you're done:
- A meeting stored as "2026-12-09" displays as Wednesday, December 9 for a
  viewer in US Eastern time and for a viewer in Lisbon.
- No date library, framework or new dependency was added.

## Decided by the owner
- No date library and no frameworks. "The whole point of this site is it's tiny."
- Dates are entered in meetings.json as "2026-12-09", with book and host. The
  owner adds them by hand, so that format should stay easy to type.

## Facts you can't find in the code
- Meetings are online at 7pm US Eastern. Most of the club is in the US; the
  owner is in Lisbon, and the site "looked fine" on their laptop.
- Tomas reported something similar in October, and the owner assumed he had
  misread it.
- Tomas also said the "next meeting" box is "weird on the actual day of a
  meeting". The owner is not sure it is related.
- Build is `node build.js`, which copies everything into /public. The owner then
  uploads by hand, so your job ends at the changed source.
- Code is material/site.js, loaded from index.html and meetings.html. I was only
  given site.js, the owner's notes (material/book-club-notes.md) and Wren's
  message (material/wren-message.txt). I have not seen meetings.json, build.js
  or the HTML.

## My reading of the bug (unverified, please confirm)
`new Date("2026-12-09")` is parsed as midnight UTC, and `toLocaleDateString`
then prints it in the viewer's timezone. Anyone west of UTC gets the previous
day; Lisbon doesn't. That would explain why the owner never sees it.

`renderNext` compares the same midnight-UTC value against the current time, so
a meeting stops being "next" at 7pm Eastern the evening before, a full day
before it starts. I think this is Tomas's second report and has the same cause.
If you agree, fix it in the same change. If it turns out to be something else,
report it and leave it alone.

## One open question
7pm Eastern on the 9th is already the 10th in Lisbon. The working assumption is
that the site shows the date as written in meetings.json to everyone, so it
matches the group chat. If you think viewer-local dates or a displayed time
would serve the club better, propose it; don't build it.

The same applies to when the "next meeting" box should move on to the following
meeting. Nobody has decided that. Pick something sensible, such as keeping a
meeting up through its own day, and say what you picked.

## Out of scope
Wren also asked for a past-books page, and the notes mention an RSS feed, the
favicon and automating the upload. None of that is part of this task.

## How
The route is yours. If you see a better way to reach the same goal, take it and
add a line on why. A change to the goal or to anything under "Decided by the
owner" is a proposal, not something to do.

## Report back
Lead with the answer: what was wrong and what you changed. Then:
- how you checked it, including which timezones
- anything you did differently from this brief
- anything you assumed, including the "next meeting" cutoff you chose
```

**What I added that you didn't say**
- **The diagnosis:** date-only strings are parsed as UTC midnight. It is marked as unverified in the brief.
- **The "next meeting" box:** I put Tomas's report in scope because I think it has the same cause. Your notes say you're not sure it's related, so cut that paragraph if you want the fix kept to the wrong day only.
- **Show the date as written:** I assumed everyone should see the date from `meetings.json`. A 7pm Eastern meeting is technically midnight Thursday for you in Lisbon, so this is a real choice, and it's yours.
- **The check:** Wednesday, December 9 in both US Eastern and Lisbon.
- **Out of scope:** the past-books page, RSS feed, favicon and upload automation.
- **Format stays the same:** I read "format 2026-12-09" in your notes as something to preserve.
