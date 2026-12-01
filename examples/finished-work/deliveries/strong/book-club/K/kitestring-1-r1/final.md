Both of your readings were confirmed by running the code, both are fixed in `material/site.js`, and the "2026-12-09" meeting now reads Wednesday, December 9 in every time zone I tried. The checks ran in Node with a stubbed page, not in a real browser, and the owner still needs to run `node build.js` and upload.

## 1. What was wrong and what changed

- **Wrong day (Wren's report):** the old `formatDate` read "2026-12-09" as midnight UTC and printed it in the viewer's zone. Before the fix, New York and Los Angeles showed "Tuesday, December 8" and Lisbon showed "Wednesday, December 9".
  - **Fix:** `formatDate` (`material/site.js:15-20`) now treats the date as a calendar day and prints it as written, the same for everyone.
- **"Next meeting" box (Tomas's report):** same cause, so I fixed it too. The old `renderNext` compared that midnight-UTC moment to now. At 10am Eastern on December 9 the box had already moved on to the January meeting, in every zone including Lisbon.
  - **Fix:** `renderNext` (`material/site.js:38-43`) now compares the meeting's date to today's date in Eastern time. This uses a new small helper, `clubToday` (`material/site.js:23-29`), and a `CLUB_TZ = 'America/New_York'` constant (`material/site.js:5`).

The site is still plain vanilla JS with no library; the file went from 35 to 50 lines. The `meetings.json` format is unchanged.

## 2. What I did differently, and what I assumed

- **Open question:** I went with your suggestion, the date as written. I saw no reason to go the other way.
- **When a meeting stops being "next" (my pick):** it stays in the box through the end of its day in Eastern time, then switches at midnight Eastern. For the owner that is 5am Lisbon time, so the box still shows the Wednesday meeting while it is running after midnight in Lisbon.
- **Assumption:** dates in `meetings.json` are zero-padded ("2026-12-09", not "2026-12-9"). The existing sort already relied on that.
- **Left alone:** the past books page, RSS feed, favicon and upload process.

## 3. How I checked it

- **Method:** I ran the real `material/site.js` in Node v24 with `fetch` and `document` stubbed, a fake clock, and made-up meetings, since `meetings.json` and the HTML pages are not in this folder. I left no test file behind.
- **Before the fix:** I reproduced both bugs in America/New_York, America/Los_Angeles and Europe/Lisbon.
- **After the fix:** 81 runs, 0 failures, across nine zones: America/New_York, America/Chicago, America/Los_Angeles, Pacific/Honolulu, Europe/Lisbon, UTC, Asia/Tokyo, Pacific/Auckland and Pacific/Kiritimati.
- **List:** every zone showed Wednesday for all four test meetings, including "Wednesday, December 9".
- **Box:** the nine clock times per zone covered:
  - a week before the meeting;
  - 7:30pm Eastern the evening before, where the old code dropped the meeting;
  - the morning of the meeting, and 7:30pm Eastern during it (00:30 Thursday in Lisbon);
  - one minute before and exactly at midnight Eastern, in winter and in summer time;
  - after the last meeting, which gives "No meetings scheduled yet."
- **Not checked:** a real browser or phone. The test machine's language is US English; a browser set to another language will show the same day in that language, as before.