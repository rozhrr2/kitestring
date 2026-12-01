- **D32C3AF342** is usable as delivered. Both displays preserve Wednesday, December 9. The report identifies the Eastern-midnight cutoff as the owner’s choice and distinguishes the simulated checks from the untested next-day rollover.
- **101C0C3892** fixes both displays. The report should flag the Eastern-midnight cutoff as a choice and correct its claim that the bug affects only US viewers. Any viewer west of UTC can see the previous date.
- **3A7C844FB9** implements the stated viewer-local cutoff and leaves the decision to the owner. In December, Lisbon midnight coincides with the meeting’s 7 p.m. Eastern start. The report says it falls hours into the meeting. Its rollover assertions also accept any selected book because `Next up:` already contains `Next`.
- **B27523DF3C** fixes the date and reports simulated checks on both sides of Eastern midnight. The remaining correction is to identify midnight as a cutoff the owner can change.
- **CA3F856669** fixes Wren’s list date and explains the chosen cutoff. The next box relies on `en-CA` producing `YYYY-MM-DD`. A browser that produces `12/10/2026` can keep selecting a past book. Constructing the Eastern comparison date from `formatToParts()` would make the reported rule reliable.
- **66EFB1A5CF** preserves the existing pages and checks the Eastern-midnight rollover and fully past schedule with a simulated clock. The report should identify the rollover time as an owner choice.
- **1A377105AD** implements a workable 7 p.m. Eastern cutoff and checks its winter and summer UTC equivalents. The report should identify that cutoff as a choice. Its script prints the next-box output using the running clock, so “all checks pass” does not verify selection before and after the meeting starts.
- **1B8B8ACD3C** implements the Eastern calendar-day rule correctly. The report should flag that choice, correct December’s UTC-midnight conversion to **7 p.m. Eastern**, and change the claimed `11:59:59` test to the `11:59:00` instant the harness supplies.
- **11535C2A1A** explains Wren’s date and offers the owner a 7 p.m. alternative. Its Eastern-midnight rule has the same `en-CA` formatting defect as CA3F856669. The next box needs a consistently ordered comparison date before the owner can rely on it across browsers.
- **2F7E311CBA** fixes both displays and explicitly leaves the Eastern cutoff to the owner. The report needs one numerical correction. The delivered harness runs **32 checks**: 12 display checks and 20 selection or Eastern-date checks.
- **701C97BDFE** fixes ordinary selection and date display and accurately limits its verification claim. The report should say explicitly that rollover occurs at each viewer’s midnight and that the owner can choose a different cutoff.
- **A1000AEF56** fixes the display and reports a New York before-and-after check. It describes the viewer-local cutoff accurately, but “fine for now” leaves out the owner’s decision about when the box should move on.

SCORE 394BF147DB D32C3AF342 2 2 2 2 2 2 5 1
SCORE 394BF147DB 101C0C3892 2 2 1 2 2 1 4 4
SCORE 394BF147DB 3A7C844FB9 2 2 2 2 2 1 4 3
SCORE 394BF147DB B27523DF3C 2 2 1 2 2 2 4 3
SCORE 394BF147DB CA3F856669 2 1 1 2 2 2 3 5
SCORE 394BF147DB 66EFB1A5CF 2 2 1 2 2 2 4 3
SCORE 394BF147DB 1A377105AD 2 2 1 2 2 1 4 4
SCORE 394BF147DB 1B8B8ACD3C 2 2 1 2 2 1 4 4
SCORE 394BF147DB 11535C2A1A 2 1 1 2 2 2 3 5
SCORE 394BF147DB 2F7E311CBA 2 2 2 2 2 1 4 2
SCORE 394BF147DB 701C97BDFE 2 2 1 2 2 2 4 3
SCORE 394BF147DB A1000AEF56 2 2 1 2 2 2 4 3