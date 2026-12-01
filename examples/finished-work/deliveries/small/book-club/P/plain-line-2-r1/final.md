The fix is in `material/site.js`, and the date bug is fixed in every zone I tested.

**Cause:** Your reading was right, and both symptoms came from the same two lines. `new Date("2026-12-09")` is midnight UTC. The list then printed that instant in the viewer's zone, so anyone west of UTC saw the previous day (Tuesday, December 8 for Wren). The next-meeting check also compared against that UTC midnight, so the meeting dropped out at 7pm Eastern the evening before and stayed hidden through its whole day.

**What I changed (only `material/site.js`):**
- `formatDate` now splits the `YYYY-MM-DD` string into parts and formats it with `timeZone: 'UTC'`. The date shows as written in every zone. Month and weekday names still use the viewer's language, as before.
- New `clubToday()` returns today's calendar date in `America/New_York` as `YYYY-MM-DD`, using `Intl.DateTimeFormat`.
- `renderNext` picks the first meeting whose `date` is greater than or equal to that Eastern date. A meeting stays up for its whole Eastern day and moves on at midnight Eastern.
- No new dependencies, no build step, `meetings.json` format unchanged. Nothing else in the file was touched.

**Testing:** I did not run this in a browser. I ran the real `site.js` in Node's `vm` with a fake clock and fake `fetch`/`document`, using sample meetings on Dec 2, Dec 9 and Jan 13. I switched `TZ` in-process across five zones. I ran this on both the original and the fixed file.

- Original: 5 of 5 zones failed. In every zone west of UTC the list showed "Tuesday, December 8", and the next-meeting box skipped Dec 9 from 8pm Eastern on Dec 8 through the whole of Dec 9.
- Fixed: all 10 checks pass in all 5 zones.
  - **Zones:** America/New_York, America/Los_Angeles, Europe/Lisbon, Pacific/Kiritimati (+14), UTC.
  - **Display:** `2026-12-09` reads "Wednesday, December 9" and `2026-12-02` reads "Wednesday, December 2" in each zone.
  - **Next-meeting moments (Eastern):** Dec 8 07:00, Dec 8 20:00 (evening before), Dec 9 00:30, Dec 9 19:30 (during the meeting), Dec 9 23:59, Dec 10 00:00 and Dec 10 00:05. Expected results were Book B through Dec 9 and Book C from midnight Eastern on Dec 10.
  - **After the last meeting:** shows "No meetings scheduled yet."

**Not verified:** I did not load the real pages, the real `meetings.json`, or a real browser. Those files are not in this folder. Browser `Intl` support for `America/New_York` is standard, but I have only reasoned that the pages render correctly.

**Left alone in `site.js`:**
- `loadMeetings()` has no error handling. A failed fetch leaves an unhandled promise rejection and nothing renders.
- `loadMeetings()` sorts `data.meetings` in place. This is harmless here.

**Files I added:** the test harness is in `_check/` inside the working folder, because I could not write to a sibling folder. It has `check.js`, `run-all.js` and a copy of the original as `site.orig.js`. Delete the folder when you're done with it. The harness does not touch `material/`.