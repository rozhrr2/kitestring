The dates are fixed in `material/site.js`: meetings now show the same day for everyone (Wednesday, December 9), and the "next meeting" box no longer skips a meeting on its own day. You still need to run `node build.js` and upload, since neither `build.js` nor `meetings.json` is in this folder.

I checked it by running the file in Node with a stubbed page and simulated time zones (New York, Los Angeles, Lisbon, Tokyo), not in a real browser.

- **Wrong day:** a date like `"2026-12-09"` is read as midnight UTC, then was displayed in the visitor's own time zone. In the US that is still the evening of the 8th, so Wren saw Tuesday; in Lisbon it looked fine, which is why your laptop never showed it. The date is now formatted in UTC, so it shows as written.
- **"Next meeting" box on meeting day:** this was the same root cause, and it is what Tomas saw. The box compared midnight UTC against the current moment, so the meeting counted as past for the whole of its own day. It now compares calendar dates, and a meeting stays "next" until its day ends.

One decision I made for you: "today" for the next-meeting box is the date in US Eastern time, since your notes say meetings are 7pm Eastern. This means the box holds the meeting until midnight Eastern, including for you in Lisbon, where the meeting actually starts at midnight your time. It is one constant, `CLUB_TIME_ZONE`, at the top of the file if the club ever moves.

No library or framework was added; it uses the browser's built-in `Intl`.

The site still shows only the date, not the time. For you in Lisbon, "Wednesday, December 9" is really midnight going into Thursday, so adding "7pm Eastern" next to the date might be worth doing.