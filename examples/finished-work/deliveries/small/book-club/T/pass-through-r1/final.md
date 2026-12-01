I fixed the date bug in `material/site.js`. I didn't spawn a subagent, since you asked me to do the work.

**The cause:** `new Date("2026-12-09")` is read as UTC midnight. In US time zones that displays as the evening of December 8, which is why Wren saw Tuesday. Your laptop was probably in a zone where it looked right, and that also explains Tomas's reports.

**The fix (still vanilla JS, no library):**
- Added a `parseDay()` helper that splits `YYYY-MM-DD` and builds a local date, so the day shows correctly everywhere.
- `formatDate()` now uses `parseDay()`.
- `renderNext()` compares against today's local midnight, so a meeting stays in the "next" box for its whole day. Before, it dropped out as soon as UTC midnight passed, which is the "weird on the actual day" issue in your notes.

**Verified:** With the time zone set to New York, the new parsing gives "Wednesday, December 9" and the old one gives "Tuesday, December 8". I did not run the full site in a browser.

**Still to do:**
- Run `node build.js` and upload `/public` as usual. I didn't run the build or touch `/public`.
- The "next" logic works on whole days, so the 7pm Eastern time isn't considered. That's fine for now.
- Wren's other request, a past-books page, is not included.