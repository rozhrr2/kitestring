The fix is in `material/site.js`, and your diagnosis was right: I reproduced both problems on the unmodified file, and they share the one cause you described.

## Cause
- **Wrong day:** `new Date("2026-12-09")` is midnight UTC, and the old code displayed it in the viewer's own zone. Before the fix, US Eastern and US Pacific viewers got "Tuesday, December 8", while Lisbon and zones ahead of UTC got it right.
- **"Next meeting" box:** the old check dropped a meeting at midnight UTC on its date. That is 7pm Eastern the evening before (8pm in October, on daylight time), so the box showed the following meeting for the whole meeting day, for every viewer including Robin.

## What I changed
- **`formatDate`** now builds the date in UTC from the year, month and day in the string and formats it in UTC, so the viewer's zone no longer affects it.
- **`clubToday()`** is a new small helper that returns today's date in `America/New_York` as `YYYY-MM-DD`, using `Intl.DateTimeFormat`.
- **`renderNext`** now compares each meeting's date string with that Eastern date, so a meeting stays "next" through the end of its day there.

It adds no dependencies and leaves the `meetings.json` format alone; the rest of `site.js` is unchanged.

## What I ran
I ran the real `site.js` in Node v24 with a stubbed `fetch` and `document`, a faked clock, and four sample meetings (Oct 14, Nov 11, Dec 9, Jan 13). The viewer zone was switched per run, and the check first confirms each zone really took effect. Before the fix 75 of 102 checks failed; after it all 102 pass.

**Date display** — all six zones show "Wednesday, December 9" (and Wednesday for the other three dates):
- US Eastern
- US Pacific
- Lisbon
- Auckland (UTC+13)
- Kiritimati (UTC+14)
- Pago Pago (UTC−11)

**"Next meeting" box** — each moment gave the same result in all six viewer zones:

| Moment (US Eastern) | Box shows |
|---|---|
| Tue Dec 8, 6:30pm | December 9 |
| Tue Dec 8, 7:30pm (the old cutoff had passed) | December 9 |
| Tue Dec 8, 11:59:59pm | December 9 |
| Wed Dec 9, 12:00am, noon, 7pm, 11:59:59pm | December 9 |
| Thu Dec 10, 12:00am and 7am | January 13 |
| Tue Oct 13, 8:30pm (daylight time) | October 14 |
| Wed Oct 14, 7pm and 11:59:59pm | October 14 |
| Thu Oct 15, 12:00am | November 11 |
| Wed Jan 13, 11:59:59pm (last meeting) | January 13 |
| Thu Jan 14, 12:00am | "No meetings scheduled yet." |

## Reasoned, not run
- **No real browser.** The APIs used are standard in current browsers, but nobody has loaded the actual page yet.
- **Other browser languages.** The check pinned the display language to US English; the date logic does not depend on language, but I did not run others.
- **The real files.** `meetings.json`, the HTML pages and `build.js` are not in the folder, so the check used my sample data.

## Noticed in `site.js` but left alone
- **Unpadded dates.** A hand-typed `"2026-12-9"` would sort wrongly (already true) and would also be compared wrongly by the new "next meeting" check.
- **No year shown.** January 2027 reads as "Wednesday, January 13".
- **Meeting-day wording.** The box still says "Next up … on Wednesday, December 9" on the day itself, rather than "today".
- **Unescaped text.** Book and host names go into the page as raw HTML, so a title containing `<` or `&` would render oddly.
- **No error handling.** If `meetings.json` fails to load or has a typo, the page stays blank with no message.

## One leftover file
The check script is at `tz-check/check-dates.js`, outside `material/`. I have no delete tool, so it is still there. Run it with `node tz-check/check-dates.js`, or delete the folder. I have not seen `build.js`, so make sure it does not copy that folder into `/public`.