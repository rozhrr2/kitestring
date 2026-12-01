The dates are fixed in `material/site.js`: Wren now sees Wednesday, December 9, and so does everyone else regardless of where they are. I ran the script under simulated New York, Los Angeles, Lisbon and Tokyo clocks against sample meetings, not in a real browser or against your real `meetings.json`.

- **Wrong day:** a date like `"2026-12-09"` is read as midnight UTC, so anyone west of UTC saw the evening before, which is Tuesday the 8th for the US members. It looked fine on your laptop because Lisbon is on UTC in winter. The date is now formatted as the calendar date you typed.
- **"Next meeting" box on meeting day:** Tomas's other report was the same root cause, so I fixed it too. The old check dropped a meeting as soon as its date began in UTC, so on the day itself the box had already skipped ahead to the following meeting. It now keeps a meeting as "next" until midnight Eastern on its date.

No library or framework was added; it's still plain browser JavaScript, about ten more lines.

The dates in `meetings.json` are now treated as Eastern calendar dates, matching the 7pm Eastern meetings and the group chat. Keep entering them that way, even though 7pm Eastern is already the next day for you in Lisbon.

The fix isn't live yet: you still need to run `node build.js` and upload, since only the `material` folder is here.