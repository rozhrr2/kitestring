Your reading was right on both counts, and both are fixed in `material/site.js`, the only file changed. A meeting stored as `2026-12-09` now displays as Wednesday, December 9 for a viewer in US Eastern and in Lisbon, with no library, framework or dependency added.

## What was wrong
- **Wrong day:** `new Date("2026-12-09")` is midnight UTC, and it was printed in the viewer's timezone, so anyone west of UTC saw Tuesday, December 8. Lisbon is on UTC in winter, which is why the owner never saw it.
- **"Next meeting" box:** this is Tomas's second report and has the same cause. The meeting stopped being "next" at midnight UTC on its own day, which is 7pm Eastern the evening before. This one hit everyone, the owner included: in Lisbon the box skipped to the following meeting for the whole meeting day.

## What I changed
- **`formatDate`:** the date is now treated as a calendar day and shown exactly as written in `meetings.json` to every viewer.
- **`renderNext`:** it now compares the meeting's date with today's date in US Eastern time (new small helper `clubToday`), instead of comparing moments in time.

## How I checked it
I ran `site.js` in Node with stubbed `fetch` and `document`, a faked clock, and the viewer timezone switched per run. I ran it before the fix (it reproduced Wren's "Tuesday, December 8" in New York) and after.

- **Timezones:** New York, Lisbon, Los Angeles, Honolulu, Tokyo, Sydney and Kiritimati (UTC+14).
- **Clock times:** eight moments from Dec 1 to after the last meeting, including 7:01pm Eastern on Dec 8 (the old cutoff), 7pm Eastern on Dec 9 (already Dec 10 in Lisbon), and either side of midnight Eastern on Dec 9.
- **Result:** all 56 combinations pass, each checking both the "next meeting" box and the three-meeting list (Nov 11, Dec 9, Jan 13).
- **Summer time:** the day rollover is also correct during EDT (checked for July).
- **Not checked:** a real browser, and the real `meetings.json`, `build.js` and HTML, which I don't have. The test data assumed the shape `site.js` reads: `{ "meetings": [{ "date", "book", "host" }] }`.

## Different from the brief
- **Typos in dates:** a date not typed as `YYYY-MM-DD` (say `2026-12-9`) now shows as typed instead of "Invalid Date" or a browser's guess. Such an entry still sorts and compares wrongly, so it needs fixing in the JSON.
- **Test script:** child processes are blocked in this sandbox, so I switched timezones in-process, after confirming that takes effect. I deleted the throwaway script afterwards so `build.js` can't copy it into `/public`.

## Assumptions
- **"Next meeting" cutoff:** a meeting stays up through the end of its own day in US Eastern time, then the box moves on at midnight Eastern (5am Lisbon). I chose Eastern over the viewer's own day because midnight in Lisbon is exactly 7pm Eastern, so the owner's box would flip just as the meeting starts.
- **Date shown as written:** I kept the working assumption, so the owner sees "Wednesday, December 9" for a meeting that is at midnight on the 10th for them.
- **Language:** the weekday and month still follow the viewer's browser language, as before (a Portuguese browser shows "quarta-feira, 9 de dezembro").

## Proposal (not built)
Add the time next to the date, e.g. "Wednesday, December 9, 7pm ET". It keeps the date matching the group chat and removes the one remaining ambiguity, for the owner in Lisbon. A fixed piece of text would cover it, with no change to `meetings.json`.