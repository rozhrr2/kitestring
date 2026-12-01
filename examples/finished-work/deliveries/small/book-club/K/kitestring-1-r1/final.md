The fix is in `material/site.js`. The Dec 9 meeting now reads "Wednesday, December 9" in every zone I tested, and the "next" box keeps it until the day is over.

**1. What was wrong and what I changed**

- **Wrong day (`formatDate`, site.js:10–16):** `new Date("2026-12-09")` is midnight UTC. The code then printed it in the viewer's local zone, so anyone west of UTC saw the evening before. I confirmed this by running the original code: in Los Angeles the Dec 9 meeting printed as "Tuesday, December 8". Lisbon, being on UTC in winter, showed the right day, which is why the owner never saw it. Fix: parse the date parts, build the date in UTC, and format with `timeZone: 'UTC'`. Every viewer now sees the day as written.
- **"Next" box dropping out early (`renderNext`, site.js:~28–33):** This was the same cause. It compared that midnight-UTC instant to now, so a meeting vanished at 7pm Eastern the night before. I confirmed this too: at noon Eastern on Dec 9 the original code had already moved on to the Dec 16 meeting. Fix: compare calendar dates. I added `todayEastern()` (site.js:~20–27), which uses built-in `Intl.DateTimeFormat` with `America/New_York`. Both sides are then plain `YYYY-MM-DD` strings. This is the same cause as Tomas's report, so I fixed it too.
- No date library, no framework, and `meetings.json` format unchanged.

**2. Where I differed from the brief, and what I assumed**

- **Display choice:** I took your suggestion and show the date as written, the same for everyone. That matches the group chat. I did not build the per-viewer option.
- **"Next" rule I picked:** A meeting stays "next" for its whole Eastern calendar day and drops off the following morning Eastern. Every viewer sees the same box. The owner should confirm this, since it is the open decision.
- **Extra file:** I added `tests/tz-check.js` in the working folder. It is a test script, not part of the site, and it is not in `/public`. Delete it if you don't want it there.
- **Not touched:** the past-books page, RSS, favicon, `build.js`, and the upload process. I did not run `node build.js`, since the owner uploads by hand and the build copies `material/` into `/public`. Whoever runs the build should check that the copy includes the new `site.js`.

**3. How I checked it**

- I ran the real `site.js` functions in Node with stubbed `fetch` and `document`. I set `process.env.TZ` at runtime for Los Angeles, New York, Lisbon, Tokyo and UTC. I also fixed the clock at Tue Dec 8 noon ET, Wed Dec 9 noon ET, and Wed Dec 9 23:30 ET.
- **Before the fix:** Los Angeles showed "Tuesday, December 8" for the Dec 9 meeting, and the "next" box had already moved on by noon ET on Dec 9.
- **After the fix:** all five zones show "Wednesday, December 9" for the Dec 9 meeting, and the "next" box still shows it at noon and 23:30 ET on Dec 9 in every zone.
- **Not tested:** I did not check the day after a meeting (for example, Thu Dec 10 ET should move on to the Dec 16 meeting). The logic is a plain string comparison, so I expect it to work, but I have not run it.
- **Not tested in a browser:** I ran the logic in Node, not in a real browser. I also did not open `index.html` or `meetings.html`, since they are not in this folder.
- **Could not run:** I could not run `node build.js`, which the brief says is outside this folder anyway.