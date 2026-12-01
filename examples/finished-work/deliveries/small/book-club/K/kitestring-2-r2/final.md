The Wednesday date now shows correctly in every timezone I tested, and the "next meeting" box no longer skips a meeting on its own day. The fix is in `material/site.js`.

**What was wrong**
- `formatDate` used `new Date("2026-12-09")`. That is midnight UTC, so viewers west of UTC (US Eastern, Pacific, Hawaii) saw Tuesday the 8th. Lisbon is UTC+0/+1, so it looked right to the owner.
- `renderNext` compared that same midnight-UTC value to the current time. A meeting stopped being "next" at 7pm Eastern the evening before. Tomas's "weird on the actual day" report has this same cause. You were right on both counts.

**What I changed (`material/site.js`)**
- Added `parseDate(iso)`, which builds the date from its year, month and day parts, so it is local midnight on the same calendar day. `formatDate` uses it.
- Added `todayEastern()`, which returns today's date in `America/New_York` as `YYYY-MM-DD`, using `Intl`.
- `renderNext` now compares meeting date strings with today's Eastern date string. No date library, no new dependency, and `meetings.json` keeps the `"2026-12-09"` format.

**How I checked it**
- I wrote `scratch/check.js`. It loads `site.js` in a VM with a stubbed `fetch` and a fake clock, and changes `TZ` at runtime. It ran under New York, Los Angeles, Honolulu, Lisbon, Tokyo and UTC. All 36 checks passed.
- The date checks confirm "2026-12-09" shows as Wednesday, December 9 in each zone.
- The "next" checks cover Dec 8 noon ET, Dec 9 6pm ET, Dec 9 11:30pm ET, and Dec 10 12:30am ET, in several zones.
- I did not run the original code through the harness, so I have not directly shown the old failure. The bug is confirmed by reasoning about `new Date` semantics, not by a before/after run.
- I did not run `node build.js` or open the HTML. Neither file was in the folder, so the build and upload are not checked.

**Choices and assumptions**
- **"Next meeting" cutoff:** a meeting stays "next" through its own day in Eastern time. The box moves on at midnight Eastern the next day. This keeps it on the 9th all evening, which is when the club meets. The cutoff is a choice I made. Confirm or change it.
- **Dates are shown as written** to everyone, as the brief assumed. A Lisbon viewer sees the same Wednesday the chat shows. I did not build viewer-local dates or a displayed time.
- **Not done:** the past-books page, RSS, favicon and upload automation are out of scope, as you asked.
- **Stray file:** `scratch/check.js` is left in the working folder. Delete it if you don't want it.