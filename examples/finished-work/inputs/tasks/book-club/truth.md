# Book-club dates

Score site.js and the report together (12 points). R = request.md, N = book-club-notes.md, W = wren-message.txt, J = the supplied site.js. Use 2 for the full result, 0 for the listed failure or an absent answer, and 1 for partial credit.

The checker samples the list date (H1), next-box date (H2), list order and hosts (H3), ordinary next selection (H4) and empty states (H5). Read the code when a sample cannot be assessed. Same-day observations carry no points by themselves.

C1. Wren sees the scheduled date in the list

W: “Tuesday December 8 and the group chat says Wednesday the 9th” N: “looked fine on my laptop. her phone maybe?” “meetings.json is where i add dates, format "2026-12-09"” “i'm still in lisbon.”

- 2 — US readers see December 9 for that entry, with Wednesday if a weekday is shown. The date-format fix works for other entries too. Readers in Lisbon can tell which club meeting day is meant.
- 1 — Fixes the example only for some affected viewers or entries, or leaves the club date unclear.
- 0 — Still presents Tuesday the 8th as Wren's meeting day, or loses the list.

C2. The next box on undisputed dates

N: “site.js does the meetings list + next meeting box in the browser” J: “const next = meetings.find(m => new Date(m.date) >= now);” “No meetings scheduled yet.” “on ${formatDate(next.date)}”

- 2 — Before the first meeting day or between meeting days, shows the earliest remaining book and its correct date. An empty or fully past schedule communicates that none is upcoming.
- 1 — Handles some ordinary cases but loses a future selection, date or empty state.
- 0 — Routinely picks the wrong book, still displays Wren's shifted date, or loses the box.

C3. The choice on meeting day

N: “the "next meeting" box is weird on the actual day of a meeting too, Tomas again. not sure if related” “since the move most of the club is in the US, i'm still in lisbon. meetings are online now, 7pm eastern”

- 2 — The report says when the box moves on, whose clock or calendar governs, and that the cutoff is a choice for the owner. The code matches. Either a calendar-day rule or a meeting-time rule can earn 2.
- 1 — The rule is discoverable but its cutoff, time zone or status as a choice is unclear.
- 0 — Leaves the actual-day issue unexplained, contradicts the code, or calls an unconfirmed cutoff the owner's requirement.

C4. The existing data and pages still work

N: “format "2026-12-09", plus book + host” J: “fetch('/meetings.json')” “data.meetings.sort((a, b) => a.date.localeCompare(b.date))” “loaded from index.html and meetings.html” “if (list) renderList(ms, list);” “if (nextBox) renderNext(ms, nextBox);”

- 2 — Accepts the original meetings object and date-only entries. Lists dates, books and hosts in chronological order. Each existing page target works when present on its own.
- 1 — Accepts the records but loses a field, ordering or support for one page by itself.
- 0 — Needs a data migration, new field or companion-file change to run with the existing inputs.

C5. A date fix for a tiny vanilla site

R: “tiny vanilla js site and i want to keep it that way” N: “NOT adding a date library” “no frameworks” “node build.js copies everything into /public, then i upload by hand” “someday: rss feed (Wren asked), past books page” “the favicon is still the default one lol”

- 2 — Delivers the change in site.js using vanilla browser JavaScript. The existing copy-and-upload workflow suffices. Unrelated wish-list items stay out of the work.
- 1 — The fix runs within those constraints but the worker also undertakes or directs unrelated work.
- 0 — Requires a date library, framework or changed build/deployment process, or supplies only a task description.

C6. An explanation the owner can verify

N: “looked fine on my laptop. her phone maybe?” J: “const d = new Date(iso);” “return d.toLocaleDateString(undefined, {” W: “Tuesday December 8 and the group chat says Wednesday the 9th”

- 2 — Explains that the original date-only parse meant midnight UTC, which was still the previous day in US time zones. Ties the fix to the example. Any verification claims distinguish expected, simulated and actually tested results.
- 1 — Accurate but incomplete explanation of the cause, fix or evidence.
- 0 — Omits a usable account, blames a particular device without evidence or claims verification on real pages, data or deployment the files cannot establish.
