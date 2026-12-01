The fix is in `material/site.js` and both problems are gone in my Node checks: every timezone now shows Wednesday, December 9, and the December 9 meeting stays in the "next meeting" box until midnight Eastern. Nothing was checked in a real browser.

## Cause

Your diagnosis was right on both counts. I ran the unmodified file first and reproduced it:

- **Wrong day:** viewers in New York, Los Angeles and Pago Pago got "Tuesday, December 8"; Lisbon, Tokyo and Kiritimati got "Wednesday, December 9".
- **Next-meeting box:** the December 9 meeting was still "next" at 6:59pm Eastern on December 8 and gone by 7:01pm, with January showing from then on. That is very likely Tomas's "weird on the day": all through meeting day the box already showed the following meeting.

## What changed in `site.js`

- **`formatDate`:** added `timeZone: 'UTC'` to the format options, so the date is formatted in the same zone it is parsed in and comes out as written. The weekday, month and day format is unchanged.
- **`clubToday()` (new):** returns today's date in `America/New_York` as `YYYY-MM-DD`, using built-in `Intl.DateTimeFormat`.
- **`renderNext`:** now picks the first meeting whose date string is on or after `clubToday()`, instead of comparing parsed dates to the current instant.
- **`CLUB_TIMEZONE`:** a new constant holding `'America/New_York'`, plus short comments.

The `meetings.json` format is untouched and there are no dependencies.

## What I ran

I ran an inline `node -e` script (Node v24.18.0, locale en-US), so no file was left in the project. It loaded the real `site.js` with stubbed `fetch` and `document`, a fake "now", and the viewer's zone set through `process.env.TZ`. The test data had meetings on 2026-07-15, 2026-11-11, 2026-12-09 and 2027-01-13.

**Rendering:** `2026-12-09` came out as "Wednesday, December 9" for New York, Los Angeles, Lisbon, Tokyo, Kiritimati (UTC+14) and Pago Pago (UTC−11). The other three dates were also correct in all six.

**Next meeting:** each row was run as a viewer in New York, Los Angeles, Lisbon and Tokyo, with identical results in all four.

| Moment (Eastern) | Box shows |
|---|---|
| Dec 8, 6:59pm | December 9 |
| Dec 8, 7:01pm (the old failure point) | December 9 |
| Dec 8, 9pm | December 9 |
| Dec 9, noon | December 9 |
| Dec 9, 11pm | December 9 |
| Dec 9, 11:59pm | December 9 |
| Dec 10, 12:00am | January 13 |
| Dec 10, 9am | January 13 |
| Jul 15, 11:59pm (daylight time) | July 15 |
| Jul 16, 12:00am (daylight time) | November 11 |
| Jan 14, 2027, 1am (after the last meeting) | "No meetings scheduled yet." |

## Not checked

- **Real browsers:** Wren's phone in particular is untested.
- **The real `meetings.json`, HTML pages and `build.js`:** they are not here, so I used made-up data and stub elements.
- **Other locales:** only en-US was run. Other locales will word the date differently, as before, but the day should be the same.

## Left alone

- **Unpadded dates:** sorting and the new "next" comparison both rely on zero-padded `YYYY-MM-DD` strings. An entry like `"2026-12-9"` would sort and compare wrongly.
- **Unescaped HTML:** `book` and `host` go into `innerHTML` as-is, so a title containing `<` or `&` could break the markup.
- **No error handling:** if `meetings.json` fails to load or parse, both boxes stay empty with no message.
- **Misleading empty message:** "No meetings scheduled yet." also appears when every meeting is in the past.
- **Stale box:** the box is computed once on page load, so a tab left open past midnight Eastern shows the old meeting until refreshed.
- **Viewer's clock:** "now" comes from the viewer's device, so a badly wrong device clock can still pick the wrong meeting.
- **Absolute path:** `/meetings.json` only works if the site is served from the domain root.

The past books page, RSS feed, favicon and upload process are untouched.