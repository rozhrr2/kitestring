I fixed the wrong-day bug in `material/site.js`. The change is still plain vanilla JS with no date library.

**The cause:** `new Date("2026-12-09")` is parsed as midnight UTC. In US time zones that is 7pm on the previous day, so Wednesday the 9th showed as Tuesday the 8th. That matches Wren's message exactly. Your laptop was probably in a time zone where it looked right.

**The fix:**
- `parseDay()` builds the date from its year, month, and day parts, so the list shows the calendar date the way you wrote it, for everyone.
- `meetingStart()` treats each meeting as 7pm US Eastern and uses `Intl` to handle EST/EDT. The "Next up" box now uses this, so it keeps showing a meeting until it starts. Before, it switched over at midnight UTC, which is why it looked wrong on meeting days.

**Checks:** I added `checks/check-dates.js`, which loads the helpers from `site.js` and checks the Dec 9 list label, the EST and EDT start times, and the next-meeting text. All checks pass. The checks ran in the sandbox's time zone only, so I haven't tested other zones. The fix doesn't depend on the viewer's time zone, but a quick look in a browser would confirm it.

**Not done:**
- I didn't run `build.js`, and `meetings.json` isn't in this folder. Your site's `/meetings.json` still needs no changes, since the date strings are already in the right format.
- I didn't touch Wren's past-books page or the RSS request. Those are separate features.