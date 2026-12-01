**Fixed in `material/site.js`. Your reading was right, and Tomas's report has the same cause.**

**What was wrong:** `new Date("2026-12-09")` is parsed as midnight UTC. In US Eastern that is 7pm on Dec 8, so the list showed "Tuesday, December 8". The "next meeting" box compared against that same instant, so it stopped showing a meeting at 7pm Eastern the evening before. On the meeting day itself it had already moved on to the following meeting, which is probably what Tomas saw.

**What I changed (all in `material/site.js`):**
- `formatDate` now passes `timeZone: 'UTC'`, so a date is shown as written, in every zone.
- New `todayIso()` returns the viewer's local calendar date as `YYYY-MM-DD`.
- `renderNext` compares meeting dates to `todayIso()` as strings. No `Date` parsing of the stored dates is left.

No libraries, no new files in the site, `meetings.json` format unchanged.

**How I checked it:** `checks/dates-test.js` runs the real `site.js` in a sandbox and switches the timezone at runtime. All 12 checks pass.
- Display of `2026-12-09` is Wednesday, December 9 in America/New_York, America/Los_Angeles, Europe/Lisbon, Pacific/Auckland, Pacific/Honolulu and UTC.
- Running the original expression confirms the bug: New York gives "Tuesday, December 8", Lisbon gives "Wednesday, December 9".
- "Next" cutoff checked for Eastern and Lisbon viewers: the meeting stays next through Dec 9, and moves on at the start of Dec 10 in the viewer's zone.

**Differences from the brief / things I didn't do:**
- I did not run `node build.js` or view the pages in a browser. `build.js`, `meetings.json` and the HTML were not in the material, so I couldn't build or check them. `site.js` is the only file changed. The HTML needs no change as far as I can tell, since both pages call `formatDate` and `renderNext` from `site.js`. Worth a glance after the upload.
- The check script lives in `checks/`, which is outside `material/`. You can delete it if you don't want it in the repo.

**Assumptions and decisions:**
- **"Next meeting" cutoff:** a meeting stays "next" through its own calendar day, judged by the viewer's local date. The box moves on at the start of the next day. Eastern viewers therefore see the 9th as next all day on the 9th. Lisbon viewers see the change at midnight Lisbon time, which is 7pm Eastern on the 9th, a few hours into the meeting. That is a sensible default, but it is your call.
- **Open question, not built:** I kept dates as written, as you asked. If you later want the displayed time (7pm Eastern) or viewer-local dates, that would need a time field in `meetings.json` and a small change to `formatDate`. I haven't built it.
- Out of scope and untouched: past-books page, RSS, favicon, upload automation.