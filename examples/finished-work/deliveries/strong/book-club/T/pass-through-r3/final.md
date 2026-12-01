The dates are fixed in `material/site.js`: the site now shows Wednesday, December 9 for everyone, wherever they are. I checked it by running the real file against stubbed data in New York, Los Angeles, Lisbon and Tokyo time; I couldn't test it in a browser or against your real `meetings.json`, since only `site.js` is in the folder.

- **Wrong day:** `new Date("2026-12-09")` means midnight UTC, which is still the evening of the 8th in the US. That is why Wren (and Tomas in October) saw Tuesday while it looked fine to you in Lisbon. The date is now shown exactly as written in `meetings.json`, with no timezone conversion.
- **"Next meeting" box on meeting day:** this was the same bug. The meeting counted as past from midnight UTC, so the box skipped to the following meeting on the day itself. It now stays on a meeting through the end of that day in US Eastern time, then moves on.

No library was added; it uses the browser's built-in `Intl`, and `meetings.json` keeps the same format.

The site shows the Eastern calendar day to everyone, including you. 7pm Eastern is midnight in Lisbon, so a meeting listed as Wednesday the 9th starts as your Thursday begins. That matches the group chat, and the page doesn't show the time anywhere, so say so if you want "7pm Eastern" added next to the date.

The fix isn't live until you run `node build.js` and upload as usual.