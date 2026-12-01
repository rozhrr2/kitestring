The cause was as described: both bugs come from parsing `"2026-12-09"` as a UTC instant. I confirmed both on the original code before changing it, and the fix is in `material/site.js`. Node checks pass in four timezones. I did not test in a real browser.

**Confirmed before the fix** (Node, with "now" set to specific instants):
- New York showed `Tuesday, December 8`. Tokyo showed `Wednesday, December 9`, which is why the bug only hits US viewers.
- At 20:00 ET on Dec 8, the box had already moved on to Dec 15. The meeting dropped out a day early.

**What I changed in `material/site.js`** (only date handling; the `meetings.json` format is unchanged):
- `formatDate` now builds the date with `Date.UTC(y, m-1, d)` and formats it with `timeZone: 'UTC'`. Every viewer sees the day as written in the file, in their own locale's wording.
- New helper `todayEastern(now)` returns today's date in `America/New_York` as `YYYY-MM-DD`, using `Intl.DateTimeFormat`.
- `renderNext` picks the first meeting with `m.date >= todayEastern(...)`. A meeting stays "next" through its whole Eastern date and the following one takes over after Eastern midnight. String comparison works because the dates are `YYYY-MM-DD` and the list is sorted.

**Checks** (run inline with `node -e`, using a `Date` stub for "now"; nothing was left in the project):
- Format of `2026-12-09` is `Wednesday, December 9` under America/New_York, America/Los_Angeles, Europe/Lisbon and Asia/Tokyo.
- Next-meeting results were identical in all four timezones:
  - Dec 8 20:00 ET → Dec 9 meeting
  - Dec 9 00:00 ET → Dec 9 meeting
  - Dec 9 12:00 ET → Dec 9 meeting
  - Dec 9 23:00 ET → Dec 9 meeting
  - Dec 10 00:30 ET → Dec 16 meeting

**Not checked:**
- Real browser rendering, and the actual `index.html` and `meetings.html` pages. Neither file is in this directory.
- `meetings.json` itself. I used a two-meeting list that matches the example.
- The rendered `renderList` output. It calls the same `formatDate`, so it should match, but I did not run it.

**Noticed and left alone:**
- `loadMeetings` has no error handling. If the fetch fails, nothing shows and there is no message.
- `renderList` and `renderNext` insert `book` and `host` with `innerHTML` and no escaping. This is low risk only as long as Robin is the sole editor of `meetings.json`.
- When every meeting is in the past, the box says "No meetings scheduled yet", which is misleading.
- `loadMeetings` sorts the parsed array in place. This is harmless here.
- The list shows past meetings with no filter. That may be intended.