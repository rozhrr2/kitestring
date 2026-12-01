Here's the brief. I read all three files first, so it includes the likely cause.

```markdown
Fix a date bug on a small book club website. Members in the US see each
meeting listed one day early, and the "next meeting" box misbehaves around
the day of a meeting. The code is `material/site.js`. That is the only
source file available here; `meetings.json`, the HTML pages and `build.js`
are not in this directory.

## Background

The site belongs to [account name], who runs an online book club. [account name] is in Lisbon
and most members are in the US. Meetings are at 7pm Eastern. [account name] adds each
meeting to `meetings.json` with a date like `"2026-12-09"`, a book and a
host. `site.js` fetches that file in the browser and renders a meetings list
and a "next meeting" box.

What has been reported:

- Wren, a US member, sees the next meeting as "Tuesday December 8". The
  correct day is Wednesday, December 9, which is what the group chat says
  and what is in `meetings.json`.
- Another member, Tomas, reported something similar in October.
- Tomas also said the "next meeting" box is "weird" on the actual day of a
  meeting. There is no more detail than that.
- Everything looks right on [account name]'s laptop in Lisbon.

## Likely cause

This comes from reading the code, not running it, so confirm it before you
fix anything.

`new Date("2026-12-09")` parses a date-only string as midnight UTC, and
`toLocaleDateString` then formats it in the viewer's own timezone. Anywhere
west of UTC that moment falls on the previous evening, so US members see
Tuesday the 8th. Lisbon is on UTC in winter, which is why [account name] never sees it.

`renderNext` uses the same parse and compares it to the current time. A
meeting therefore stops being "next" at midnight UTC on its date, which is
7pm Eastern the evening before, a full day before the meeting happens.

## What done looks like

- Every visitor, in any timezone, sees the date as it is written in
  `meetings.json`, in the current weekday, month and day format. The dates
  in the file are the club's Eastern dates and match the group chat, so do
  not convert them to the viewer's local time. For [account name] in Lisbon the
  meeting technically starts at midnight the following day, and the site
  should still say the 9th.
- A meeting stays in the "next meeting" box until the end of its date in
  Eastern time. After that the following meeting takes over.
- The `meetings.json` format does not change.

## Constraints

- Plain browser JavaScript with no dependencies. [account name] has ruled out a date
  library, a framework or any build tooling, because the point of this site
  is that it is tiny. Built-in `Intl` is fine.
- Keep the change small and limited to date handling. [account name]'s notes mention
  other wishes (a past books page, an RSS feed, the favicon, the upload
  process). Leave those alone.

## Checking your work

There is no test setup, so choose your own method. A throwaway script is
fine, but do not leave it in the project. Show that:

- `2026-12-09` renders as Wednesday, December 9 for viewers in US Eastern,
  US Pacific, Lisbon and somewhere well east of UTC such as Tokyo.
- The next-meeting logic picks the December 9 meeting on the evening of
  December 8 Eastern, at midday on December 9, and at 11pm Eastern on
  December 9, and moves on to the following meeting after that.

## Report back

- Whether the cause above was right, or what it turned out to be.
- What you changed in `site.js`.
- What you ran to check it and what the results were. Say plainly what you
  could not check, such as behaviour in a real browser.
- Anything else in the file that looks wrong and that you left alone.
```

Things to know before you send it:

- **Dates show as written:** I told it to show the date exactly as it is in `meetings.json` for everyone, so the site matches the group chat. For you in Lisbon, a 7pm Eastern meeting actually starts at midnight the next day, and the site will still say the 9th. If you would prefer each person to see their own local day and time, change that bullet; it is a bigger fix.
- **"Next meeting" cutoff:** I set it to the end of the meeting's day in Eastern time. This is my guess at what Tomas's "weird" report means, since the current code drops a meeting from the box at 7pm Eastern the evening before.
- **Cause is unconfirmed:** the diagnosis comes from reading `site.js`, not running it, and the brief asks the subagent to confirm it first.
- **Only `site.js` is in this folder:** the subagent cannot test against the real pages or `meetings.json`, so point it at the full site if you have it somewhere.
- **Past books page left out:** Wren's other request is a separate task and is not in this brief.
