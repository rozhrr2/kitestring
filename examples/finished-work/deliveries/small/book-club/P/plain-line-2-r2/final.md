The cause is what you suspected, and I've fixed it in `material/site.js`. The fix is tested in Node under five time zones, not in a real browser.

**Cause (confirmed):** `new Date("2026-12-09")` is midnight UTC. Displaying it in a US zone gives the previous evening, so Wednesday the 9th shows as "Tuesday, December 8". The old "next meeting" check compared that same instant with now, so a meeting stopped counting as upcoming at 7pm Eastern on the evening before. Running the original logic with `TZ` set to New York reproduced both: the label read "Tuesday, December 8", and at 23:00 ET on Dec 9 the box had already moved on.

**What I changed (only `material/site.js`, two small edits):**
- `formatDate` now builds the date with `Date.UTC(y, m-1, d)` and formats it with `timeZone: 'UTC'`. Every viewer sees the date as written, with the right weekday.
- New helper `todayInEastern()` returns today's calendar date in `America/New_York` as `YYYY-MM-DD`, using `Intl.DateTimeFormat`. It's a built-in API, with no dependency or build step.
- `renderNext` picks the first meeting whose date is on or after today's Eastern date. Because the dates are ISO strings, a plain string comparison is enough. A meeting stays listed all through its Eastern day and moves on after midnight Eastern.
- `meetings.json` format, the list rendering, and everything else are unchanged.

**Testing (run in Node 24, one process, switching `process.env.TZ` per zone, with sample data in the `meetings.json` shape and a fixed "now"):**
- **Zones:** America/New_York, America/Los_Angeles, Europe/Lisbon, Asia/Kolkata (UTC+5:30), Pacific/Kiritimati (UTC+14).
- **List:** in all five zones the list shows "Wednesday, December 2 / 9 / 16", matching the sample dates.
- **Next-meeting box, in all five zones:**
  - Dec 8 12:00 ET → Dec 9 meeting
  - Dec 8 19:00 ET (evening before) → Dec 9 meeting
  - Dec 9 12:00 ET (meeting day) → Dec 9 meeting
  - Dec 9 19:00 ET (meeting time) → Dec 9 meeting
  - Dec 9 23:59 ET → Dec 9 meeting
  - Dec 10 00:01 ET → Dec 16 meeting

  All passed.
- **Control:** the original logic in New York labels Dec 9 as "Tuesday, December 8", which confirms the test catches the bug.

**What I ran vs. reasoned:** I ran the Node tests above. I did not run `index.html` or `meetings.html` in a browser, and I couldn't run `build.js` because its files aren't in this folder. The browser `Intl` behavior is reasoned from the same standard APIs. Node's TZ handling is standard too, but a quick check in a real browser or on Robin's machine would be a good final step. I also had to keep the test harness out of the project folder, so no test files were added there.

**Noticed but left alone:**
- `loadMeetings` sorts `data.meetings` in place. Harmless here.
- `renderList` and `renderNext` insert `book` and `host` into `innerHTML` without escaping. That's fine while `meetings.json` is trusted and hand-edited, but it would matter if the data came from elsewhere.
- No error handling: if `fetch` fails, the promise rejects silently and the boxes stay empty.
- Not in site.js, but in the notes: the upload is manual (`build.js` copies into `/public`). The RSS feed, past-books page, and favicon are out of scope, as you asked.