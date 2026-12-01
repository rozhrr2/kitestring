The fix is in `material/site.js` and your diagnosis was right: both problems come from treating the date string as midnight UTC. With the fix, `2026-12-09` reads "Wednesday, December 9" in every zone I tested, and the "next meeting" box holds each meeting until midnight Eastern at the end of its date.

## Cause
- **Wrong day:** `new Date("2026-12-09")` is midnight UTC, and `formatDate` displayed it in the viewer's zone. On the unmodified file, every zone west of UTC showed "Tuesday, December 8".
- **Next meeting box:** `new Date(m.date) >= now` dropped a meeting at midnight UTC on its date, which is 7pm Eastern the evening before (8pm in October).
- **One refinement to your reading:** the box bug is not limited to the US. It was wrong in Lisbon too, for the whole of every meeting day, so Robin could have seen that one.

## What I changed
- **`formatDate`:** it now reads the year, month and day out of the string, builds the date in UTC and formats it in UTC, so the viewer's zone cannot shift it. It still uses the viewer's own language.
- **`clubToday()` (new):** it gets today's date in `America/New_York` through `Intl.DateTimeFormat`, as `YYYY-MM-DD`.
- **`renderNext`:** it now compares `m.date >= today` as text.
- **Malformed dates:** a date not in `YYYY-MM-DD` form is now shown as written instead of "Invalid Date".

There are no new dependencies or build step, and the `meetings.json` format is unchanged.

## What I ran
I ran `site.js` in Node 24 with a fake `fetch`, a fake `document` and a fake clock, using my own sample data of seven meetings. The harness is `checks/date-check.js`, kept outside `material/` so the build does not copy it; delete it if you don't want it. Run it with `node checks/date-check.js`.

| Viewer zone | Before: `2026-12-09` shows as | Before: list / box | After: list / box |
|---|---|---|---|
| US Eastern (New York) | Tuesday, December 8 | 0/7, 1/19 | 7/7, 19/19 |
| US Pacific (Los Angeles) | Tuesday, December 8 | 0/7, 1/19 | 7/7, 19/19 |
| Honolulu | Tuesday, December 8 | 0/7, 1/19 | 7/7, 19/19 |
| Santiago | Tuesday, December 8 | 0/7, 1/19 | 7/7, 19/19 |
| UTC | Wednesday, December 9 | 7/7, 7/19 | 7/7, 19/19 |
| Lisbon | Wednesday, December 9 | 7/7, 7/19 | 7/7, 19/19 |
| Auckland (UTC+13) | Wednesday, December 9 | 7/7, 7/19 | 7/7, 19/19 |
| Kiritimati (UTC+14) | Wednesday, December 9 | 7/7, 7/19 | 7/7, 19/19 |

The 19 box moments, each checked in all eight zones after the fix:
- **Evening before (Dec 8):** 6:59pm, 7:01pm and 11:59:59pm Eastern all show the Dec 9 meeting. The old code had already skipped to January by 7:01pm.
- **Meeting day (Dec 9):** 12:00am, noon, 7pm, 9pm and 11:59:59pm Eastern all show Dec 9.
- **Day over:** at 12:00am Eastern on Dec 10 the box moves to Jan 13.
- **October (Eastern is UTC-4):** the same edges around Oct 14 hold, and the box moves on at 12:00am on Oct 15.
- **Clocks-back day (Nov 1):** the meeting still shows at 11:30pm and the box moves on at midnight.
- **Last meeting:** it shows through 11:59:59pm on Jan 13, then "No meetings scheduled yet."
- **A week out:** noon on Dec 1 shows Dec 9.

The sandbox blocks child processes, so the harness switches zones by setting `TZ` inside one process. It confirms each zone's UTC offset before trusting the results, and all eight matched.

## What I only reasoned out
- **Real browsers:** I did not test in one. The APIs used are standard in every current browser, but Wren's phone is the real confirmation.
- **The real site:** I did not have `meetings.json`, the HTML pages or `build.js`. I kept the element ids and the `/meetings.json` fetch as they were.
- **Other languages:** only an English (`en-US`) environment was run.

## Noticed in `site.js` but left alone
- **Unescaped text:** book and host go into `innerHTML` as-is, so a title containing `<` or `&` would render wrongly.
- **No error handling:** if `meetings.json` fails to load or has a typo, both areas stay blank with no message.
- **No year shown:** a January 2027 meeting reads just "Wednesday, January 13".
- **No live update:** the box is worked out once on page load, so a tab left open past midnight Eastern shows the old meeting until refreshed.
- **Zero-padding assumed:** sorting, and now the "next" comparison, rely on `2026-12-09` rather than `2026-12-9`.

The past books page, RSS feed, favicon and upload process are untouched.