Your reading was right on both counts, and both are fixed in `material/site.js`: a meeting stored as `2026-12-09` now shows as Wednesday, December 9 for every viewer, and the "next meeting" box no longer drops a meeting the evening before.

## What was wrong
- **Wrong day:** `new Date("2026-12-09")` is midnight UTC, and the date was then printed in the viewer's timezone. Anyone west of UTC saw Tuesday, December 8; Lisbon saw the right day, which is why the owner never noticed.
- **"Next meeting" box:** it compared that same midnight-UTC value to the current time, so a meeting stopped being "next" at 7pm Eastern the evening before. This is Tomas's second report and has the same cause. In Lisbon the box moved on at midnight as the meeting's date began, so the owner's laptop was wrong on meeting day too.

## What I changed
- **Date display:** `formatDate` now reads the year, month and day straight from the string and formats them pinned to UTC, so the day never shifts with the viewer's timezone.
- **"Next meeting" box:** `renderNext` now compares each meeting's date with today's date in US Eastern time, using the browser's built-in `Intl`.
- **Nothing else:** no library, no framework, no new files, and `meetings.json` keeps the same format.

## How I checked it
I ran the original and the fixed `site.js` in Node with `fetch`, `document` and the clock stubbed; I did not run it in a real browser or against the real `meetings.json` and HTML, which I don't have.

- **Timezones:** New York, Los Angeles, Honolulu, Lisbon, Berlin, Tokyo and Auckland.
- **Original code:** reproduced Wren's report exactly — "Tuesday, December 8" in the three US zones, "Wednesday, December 9" in Lisbon and Tokyo — and the box flipping at 7:01pm Eastern on the 8th.
- **Fixed code:** all seven zones show Wednesday, December 9 (and July 15 and January 13 for the other two test meetings).
- **Box timing:** it holds December 9 at 6:59pm and 7:01pm Eastern on the 8th, at 7pm on the 9th and at 11:59pm on the 9th, then moves on at 12:01am Eastern on the 10th.
- **Summer time:** a July meeting behaves the same way, and the box shows "No meetings scheduled yet." after the last meeting.

## Done differently from the brief
- **Cutoff uses the Eastern day, not the viewer's day.** With the viewer's own day, the box would move on for the owner in Lisbon at the minute the meeting starts, and earlier still for anyone further east. Using Eastern time means it changes at the same moment for everyone.
- **No test file left behind.** The checks ran inline, because the build copies everything into `/public`.

## Assumptions
- **Cutoff I picked:** a meeting stays "next" until midnight Eastern at the end of its own day, about five hours after it starts. The timezone is one constant, `CLUB_TIMEZONE`, at the top of the file.
- **Date as written:** everyone sees the date in `meetings.json`, matching the group chat. I'd keep that rather than viewer-local dates.
- **Language:** the weekday and month still follow the viewer's browser language, as before. A browser set to Portuguese shows the 9th in Portuguese; my checks ran in en-US only.
- **Typos:** a date not in `YYYY-MM-DD` form (e.g. `2026-12-9`) now shows as typed instead of "Invalid Date". It may still sort or count as "next" wrongly.

## Proposal, not built
Add the time to the page, e.g. "Wednesday, December 9, 7pm Eastern". For the owner the meeting actually happens at midnight going into the 10th, and the date alone doesn't say that.