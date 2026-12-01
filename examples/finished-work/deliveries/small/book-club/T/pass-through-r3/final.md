I fixed the date handling in `material/site.js`. I could not reproduce the bug here, so the fix is verified by reading and by one partial run, not by a US-time-zone test.

**What was wrong:** `new Date("2026-12-09")` is parsed as midnight UTC. In US time zones that is still the evening of Dec 8, so the meeting shows as Tuesday. Your laptop may be in a zone where it happens to look right, which would explain why it only breaks for some people. The "next meeting" check had a similar problem: it compared against the current time, so a meeting could drop off as "next" on the day it happens.

**What I changed:**
- Added a `parseDate` helper. It reads `YYYY-MM-DD` as a local calendar date, so Dec 9 stays Dec 9 everywhere. Other formats fall back to `new Date(...)`.
- `formatDate` now uses that helper.
- The "next meeting" check compares against the start of today, so a meeting stays "next" through its own day.

**What I did not do:**
- I didn't add a date library or any new dependencies.
- I didn't touch `build.js`, the upload step, or `meetings.json`. That file isn't in this folder, so I couldn't check its contents. Its dates should already be in the `2026-12-09` format your notes describe.
- The sandbox runs in a non-US time zone, so I couldn't test the Eastern case directly. Please load the page once from a US browser and confirm the next meeting reads "Wednesday, December 9."

**Wren's message:** the site should now show Wednesday, December 9. Her past-books page and RSS request are separate features and I haven't started on them.