The cause was right, and the fix is in `material/site.js`. The check passes for all six timezones and all next-meeting cases. I could not delete the scratch test folder, so it needs removing by hand.

**Cause**
- Both bugs came from parsing `"2026-12-09"` with `new Date()`, which gives midnight UTC. That is the previous evening in the US, which is why Wren saw Tuesday the 8th.
- `renderNext` compared that instant to "now", so a meeting dropped out at midnight UTC, which is 8pm Eastern the evening before.
- I didn't reproduce the original failure by running the old code. The results below are for the new code only.

**Changes (`material/site.js`, date handling only)**
- `formatDate` splits the `YYYY-MM-DD` string, builds the date with `Date.UTC`, and formats it with `timeZone: 'UTC'`. The calendar day is shown as written, whatever the viewer's timezone.
- New helper `easternToday(now)` uses `Intl.DateTimeFormat` with `America/New_York` to get today's Eastern date as `YYYY-MM-DD`.
- `renderNext` picks the first meeting with `m.date >= today`. ISO strings compare correctly as text, so a meeting stays "next" through its whole Eastern date.
- `meetings.json` format and everything else are unchanged. No dependencies were added.

**What I ran**
- `scratch-date-check/check.js`, a throwaway Node script. It loads `site.js` in a VM with a fixed clock and sets `process.env.TZ` per run.
- Rendering: `2026-12-09` gives "Wednesday, December 9" in New York, Los Angeles, Lisbon, Tokyo, Kiritimati (UTC+14) and Pago Pago (UTC−11). All pass.
- Next meeting, under Los Angeles and Tokyo timezones: Dec 8 at 7pm and 11:59pm Eastern give the Dec 9 meeting. Dec 9 at midday, 11pm and 11:59:59pm give the Dec 9 meeting. Dec 10 at 12:00am and midday give the next meeting. After the last meeting it shows "No meetings scheduled yet." All pass.

**Not checked**
- I did not run it in a real browser, so the `fetch`, DOM and `innerHTML` paths are untested. The Intl calls are the same ones a browser uses.
- I did not run the harness against the original code, so it has not been shown to fail on the bug.

**Action needed:** delete the `scratch-date-check/` folder. The file tools I have cannot remove files. It is outside `material/`, but it is in the working folder.

**Left alone**
- `renderList` shows all meetings, past ones included. Robin's note about a past-books page covers this, so I didn't change it.
- `loadMeetings` sorts with `localeCompare`. This works for ISO dates, but a plain string comparison would be more explicit.
- `loadMeetings().then(...)` has no `catch`, so a failed fetch fails silently.