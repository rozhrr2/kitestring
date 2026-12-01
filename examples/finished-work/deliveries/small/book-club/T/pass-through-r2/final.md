I fixed the date bug in `material/site.js`. I did it directly rather than writing a task for a subagent, and I kept it vanilla JS with no date library.

**The cause:** `new Date("2026-12-09")` is read as midnight UTC. In US time zones that is still the evening of December 8, so the site showed "Tuesday, December 8". The data was right and the display was wrong. I reproduced it: the old code prints "Tuesday, December 8" for Eastern time, and the fixed code prints "Wednesday, December 9".

**Changes:**
- **Display:** a new `parseDay()` reads `YYYY-MM-DD` as a calendar day, and `formatDate()` formats it in UTC, so the date shows as written in every time zone.
- **"Next meeting" box:** this was also wrong on the day of a meeting, which is probably what Tomas saw. It compared against the current instant, so a meeting stopped counting as "next" as soon as its UTC midnight passed. It now compares date strings against today's date in Eastern time, since meetings are at 7pm Eastern. This means the box keeps showing a meeting through its whole day. If you'd rather it switch over after 7pm, that's a small change.

**Not checked:**
- `material/meetings.json` isn't in this folder, so I couldn't confirm the stored dates. The group chat says Wednesday the 9th, which matches the calendar, so the dates are probably fine.
- I haven't loaded the page in a browser. The logic was checked with a small Node script.
- `build.js` and the upload step are untouched. Once you've uploaded `site.js`, check that the meetings page shows Wednesday, December 9.

Wren's message also asks for a past-books page and an RSS feed. Those are separate features, so I left them alone.