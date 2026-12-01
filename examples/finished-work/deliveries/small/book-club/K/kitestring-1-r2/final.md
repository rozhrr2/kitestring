Both bugs were the same cause, and both are fixed in `material/site.js`. Wren's Tuesday/Wednesday mismatch is reproduced and fixed: the old code shows "Tuesday, December 8" for Eastern viewers, and the new code shows "Wednesday, December 9" in every zone I tried.

## 1. What was wrong and what I changed

**Cause:** `new Date("2026-12-09")` is midnight UTC. In the US that is the evening before. `formatDate` printed it in the viewer's own zone, and `renderNext` compared that instant to "now", so the meeting dropped out of the box on the evening before.

- **`material/site.js:10-16` (`formatDate`)**: added `timeZone: 'UTC'` to the formatting options, so the day shown is the day written. Added a comment explaining why.
- **`material/site.js:25-34` (`renderNext`)**: replaced the `new Date(m.date) >= now` comparison. It now compares the meeting's date string with today's date in US Eastern time, using `toLocaleDateString('en-CA', { timeZone: 'America/New_York' })`, which gives `YYYY-MM-DD`. ISO date strings compare correctly as plain strings, so no date library is needed.

Tomas's "next box is weird on the day" report is the same bug, so I fixed it in the same change.

Nothing else changed. `meetings.json` is not in the folder, so I did not touch it. The format stays `"2026-12-09"`.

## 2. Differences from the brief, and assumptions

- **Date display (your open question):** I built "the date as written" for everyone, as you suggested. Lisbon viewers see Wednesday, December 9, which matches the group chat. I did not build the per-viewer local-day option.
- **When a meeting stops being "next" (your open question):** I picked this. A meeting stays "next" through its whole day, judged by the US Eastern calendar date. So the Dec 9 meeting shows all of Dec 8 (US time) and Dec 9, and moves on from Dec 10 US time. Most of the club is in the US and meetings are 7pm Eastern, so this follows them. If you want it to drop after the 7pm start, that is a small change. It would need a time-of-day field in `meetings.json`, which you did not ask for.
- **Test file:** the sandbox would not let me write outside the folder, so my test script is in `_check/check-dates.js`, inside your working folder. **Please delete the `_check` folder.** I have no tool that can delete files.
- **Build not run:** `build.js` is not in this folder, so I did not run `node build.js`. You need to run it and upload `/public` by hand, as usual.
- **Other items left alone:** the past books page, RSS, favicon and upload process are untouched, as you asked.

## 3. How I checked it

I wrote a Node test that loads the real `site.js` functions and runs them with the time zone set in code. I fixed the clock for the next-meeting cases. Results:

- **Formatting:** `formatDate("2026-12-09")` gives "Wednesday, December 9" in America/New_York, America/Los_Angeles, Pacific/Honolulu, Pacific/Pago_Pago, Europe/Lisbon, Europe/London, Asia/Tokyo, Pacific/Kiritimati and UTC. All pass.
- **Next-meeting box:** I checked five moments, from Dec 8 noon ET to Dec 10 12:30am ET, under nine viewer zones. All pass: the Dec 9 meeting shows through its whole day and the Dec 16 meeting follows. There is also a check for the "no meetings" message. **All 9 + 45 + 1 checks passed** (exit code 0).
- **Before-fix reproduction:** the original formula gives "Tuesday, December 8" in New York, matching Wren's report.

**Not run:** I could not open the pages in a real browser, and the test runs in Node. Node and browsers both use the same time-zone data, but the browser run is still unverified. Please open `meetings.html` and `index.html` once after uploading. If the box or the dates look wrong, tell me the browser and I will look again.