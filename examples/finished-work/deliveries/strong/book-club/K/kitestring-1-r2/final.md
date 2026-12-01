The fix is in `material/site.js`: "2026-12-09" now reads as Wednesday, December 9 in every time zone I tried, including US Eastern and Lisbon. I checked it in Node with a stubbed page, not in a real browser, and it still needs `node build.js` and your upload to go live.

## 1. What was wrong and what I changed

Your reading was right on both counts, and I confirmed it by running the original code before touching it.

- **Wrong day (Wren's report):** the old `formatDate` read the date as midnight UTC and printed it in the viewer's time zone. In New York and Los Angeles it printed "Tuesday, December 8"; in Lisbon it printed "Wednesday, December 9".
  - **Change:** `formatDate` (`material/site.js:13`) now treats the date as a calendar day and prints it as written, the same for everyone.
- **"Next meeting" box (Tomas's report):** same cause. The old `renderNext` dropped the December 9 meeting at 7pm Eastern on December 8 and showed January for the whole meeting day.
  - **Change:** `renderNext` (`material/site.js:40`) now compares the meeting date to today's date in Eastern time, using a small new helper, `clubToday` (`material/site.js:24`).

The file is still plain JS with no library, and the `meetings.json` format is unchanged.

## 2. What I did differently, and what I assumed

- **Date as written:** I went with your suggestion. I saw no reason to propose local-day display, so the owner in Lisbon sees Wednesday, matching the group chat.
- **When a meeting stops being "next" (my pick):** it stays in the box until midnight Eastern at the end of its date. That is 5am the next morning in Lisbon, so it stays up through the meeting for everyone. This hardcodes `America/New_York` in `clubToday`; if the club's home time zone changes, that one string changes.
- **Added, not asked for:** a date that isn't in the exact `YYYY-MM-DD` form (say "2026-12-9") now shows as typed instead of "Invalid Date". Such a typo would still sort and compare wrongly; I left that alone.
- **Assumed:** the wording follows the viewer's browser language, as it did before. If the owner's browser is set to Portuguese they will see "quarta-feira, 9 de dezembro", and a UK-English browser shows "Wednesday 9 December". The day is the same; only the phrasing differs.
- **Left alone:** past books page, RSS feed, favicon, upload process.

## 3. How I checked it

I ran the real `site.js` in Node v24 (en-US locale) with a fake `fetch`, a fake `document` and a controllable clock. All 271 checks passed.

- **Time zones:** New York, Chicago, Los Angeles, Honolulu, Lisbon, Berlin, Kolkata, Auckland, Kiritimati (UTC+14).
- **Dates shown:** the list shows "Wednesday, December 9" in every zone, and the July, November and January test meetings also show the right weekday.
- **Next box:** in every zone, December 9 stays "next" at each of these moments:
  - a week before;
  - 6:30pm and 7:30pm Eastern the evening before (the old failure point);
  - 6pm Eastern on the day;
  - 7:30pm Eastern during the meeting (already Thursday in Lisbon);
  - 11:59pm Eastern.

  At midnight Eastern it switches to January.
- **Summer time:** a July meeting rolls over at midnight Eastern daylight time as well.
- **No meetings left:** shows "No meetings scheduled yet."

**Not run:**
- No real browser or phone.
- `build.js`, `meetings.json` and the HTML pages are not in this folder, so the test used made-up meetings with the December 9 date.

I left no test files behind.