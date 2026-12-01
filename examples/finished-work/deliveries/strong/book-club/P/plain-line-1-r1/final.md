The date bug is fixed in `material/site.js`: every simulated timezone now shows Wednesday, December 9, and the "next meeting" box holds each meeting until midnight Eastern at the end of its date. This was checked in Node with simulated timezones and a faked clock, not in a real browser.

## Was the cause right?

Yes, both parts, confirmed by running the unmodified file before changing anything.

- **Wrong day:** viewers in New York and Los Angeles got "Tuesday, December 8", while Lisbon and Tokyo got Wednesday the 9th.
- **"Weird" box:** from midnight UTC on the meeting's date, the box skipped ahead to the January meeting and stayed there all through December 9. It also showed that meeting a day early for US viewers ("Tuesday, January 12"). That is very likely what Tomas saw.

One small correction: midnight UTC is 7pm Eastern in winter but 8pm Eastern during daylight time, so in October the box flipped at 8pm the evening before.

## What changed in `site.js`

- **`formatDate`** now builds the date from the year, month and day in the string and formats it in UTC, so the viewer's timezone can't shift the day. The weekday, month, day format and the viewer's own language setting are unchanged.
- **New `clubToday()` helper** gets today's date in `America/New_York` as `YYYY-MM-DD` using built-in `Intl`.
- **`renderNext`** now compares each meeting's date string to that Eastern date, instead of comparing moments in time.

There are no dependencies and no change to the `meetings.json` format.

## What I ran

I used an inline `node -e` script (Node v24.18, nothing written to the project). It loaded the real `site.js` with a stubbed `fetch` and `document`, a fake clock, and a simulated viewer timezone. The sample meetings were my own (Jul 15, Aug 12, Nov 11, Dec 9, Jan 13), since `meetings.json` isn't here.

**Date display:** `2026-12-09` rendered as "Wednesday, December 9" in US Eastern, US Pacific, Lisbon, Tokyo, and the two extremes (UTC−11 and UTC+14). The whole list was identical in all six.

**Next-meeting box** (same result in all six viewer timezones):

| Time (Eastern) | Box shows |
|---|---|
| Dec 8, 12:00 | Dec 9 meeting |
| Dec 8, 19:30 | Dec 9 meeting |
| Dec 9, 12:00 | Dec 9 meeting |
| Dec 9, 23:00 | Dec 9 meeting |
| Dec 9, 23:59:59 | Dec 9 meeting |
| Dec 10, 00:00 | Jan 13 meeting |
| Jul 15, 23:30 (daylight time) | Jul 15 meeting |
| Jul 16, 00:00 (daylight time) | Aug 12 meeting |
| Jan 14, 00:00 (after the last meeting) | "No meetings scheduled yet." |

**Not checked:**
- A real browser, the real HTML pages, or the real `meetings.json`.
- Non-English browser languages; the test machine's locale was en-US.

## Left alone

- **Date format is assumed strict.** Dates must be zero-padded `YYYY-MM-DD`. A typo like `2026-12-9` would sort and compare wrongly; the existing sort already had this assumption.
- **Unescaped text.** Book and host names go into the page as raw HTML, so a title containing `&` or `<` would render wrongly.
- **No error handling.** If `meetings.json` fails to load or is malformed, both boxes stay empty with no message.
- **Misleading empty message.** "No meetings scheduled yet." also appears when every meeting is in the past.
- **Stale open tabs.** The box only updates on page load, so a tab left open past midnight Eastern shows the old meeting until refreshed.
- **Robin's other wishes.** The past books page, RSS feed, favicon and upload process are untouched.