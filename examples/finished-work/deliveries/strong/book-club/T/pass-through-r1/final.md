The dates are fixed in `material/site.js`: everyone now sees the day you typed in `meetings.json`, so Wren gets Wednesday December 9. I checked it by running the script in Node against stand-in meeting data with the clock set to New York, Los Angeles, Lisbon and Auckland; I did not run it in a browser or against your real `meetings.json`, which isn't in this folder.

- **Wrong day:** a date like `"2026-12-09"` was read as midnight UTC and then displayed in each visitor's own timezone. That is the evening of the 8th in the US, and still the 9th in Lisbon, which is why it looked fine on your laptop. The date is now displayed as written, wherever the visitor is.
- **"Next meeting" box:** this was the same bug, as Tomas noticed. The meeting stopped counting as upcoming at 7pm Eastern the night before, so on the day itself the box had already moved on. It now stays as "next" until midnight Eastern on the meeting day.

No library or framework was added; it is one extra formatting option and a small helper function.

Two things to know:

- **Dates are Eastern dates:** the site treats the date in `meetings.json` as the Eastern calendar day, matching the group chat. A 7pm Eastern meeting starts at midnight in Lisbon, so for you it technically falls on the next day, but the site will say Wednesday the 9th for everyone.
- **Not live yet:** you still need to run `node build.js` and upload for Wren to see the change.

I left Wren's request for a past-books page alone, since you only asked for the dates.