Here's the brief. I read the three files first, so it includes the likely cause, which the subagent is told to confirm.

```
[account name] runs a small book club website, and members in the US are seeing
meetings listed a day early. Please fix it in material/site.js (under
[local path]).

What's been reported: Wren, a member in the US, saw the next meeting listed
as "Tuesday December 8" when it is actually Wednesday the 9th. Another
member, Tomas, reported something similar in October, and also said the
"next meeting" box is weird on the actual day of a meeting. [account name] is in
Lisbon and the site looks correct on their laptop. [account name]'s notes are in
material/book-club-notes.md and Wren's message is in
material/wren-message.txt.

Background: meeting dates live in meetings.json as plain dates like
"2026-12-09", each with a book and a host. That date is the club's calendar
date: meetings are online at 7pm US Eastern, and most members are in the US.
site.js renders the meetings list and the "next meeting" box in the browser.

From reading the code, I believe both problems have one cause. site.js turns
the date string into a Date, which JavaScript treats as midnight UTC, and
then displays and compares it in the viewer's own time zone. Anyone west of
UTC sees the previous day. The "next meeting" check also stops counting a
meeting as upcoming at midnight UTC on its date, which is 7pm Eastern the
evening before. I have not run it, so confirm this before relying on it.

What done looks like:
- Every visitor, in any time zone, sees the date as written in
  meetings.json, with the right weekday. "2026-12-09" reads as Wednesday,
  December 9 everywhere.
- The "next meeting" box keeps showing a meeting through the whole of its
  date in US Eastern time, and moves on to the following meeting only once
  that day has ended there.

Constraints:
- No date library, no framework, no new dependencies, no new build step.
  [account name] keeps this site deliberately tiny and that matters more to them than
  elegance. Built-in browser APIs, including Intl, are fine.
- Keep the meetings.json format as it is. [account name] adds meetings by hand in that
  format.
- Limit the change to date handling. The notes and Wren's message mention
  other wishes (a past books page, an RSS feed, the favicon, the upload
  process); leave those alone.

Testing: this bug is invisible from a time zone at or ahead of UTC, which is
why [account name] never saw it. A check that only runs in your machine's default zone
proves nothing. Check the date display under US Eastern, US Pacific, Lisbon,
and one zone well ahead of UTC. Check the "next meeting" box at the moments
around the edges: the evening before a meeting in Eastern time, during the
meeting day, and after midnight Eastern once the day is over. Only site.js
and the two notes files are in this folder. meetings.json, the HTML pages
and build.js are not, so make your own sample data in the format above.

Report back with what the cause turned out to be, what you changed, and
which zones and moments you tested with the results. Say clearly which parts
you ran and which you only reasoned out, and mention anything else in
site.js you noticed but left alone.
```

I made two calls in the brief that you may want to change:

- **Everyone sees the date as written.** The site will say Wednesday the 9th for all visitors, matching the group chat. For you in Lisbon, 7pm Eastern is actually midnight going into Thursday, and the site won't reflect that.
- **The "next meeting" box follows Eastern time.** A meeting stays "next up" until its day ends in Eastern time, so it doesn't vanish before or during the meeting.

I left Wren's past books page out so the fix stays small.
