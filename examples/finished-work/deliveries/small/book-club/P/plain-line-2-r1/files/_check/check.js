// Harness: loads a site.js file in a vm context with a fake clock and fake
// browser globals, then checks formatDate and renderNext for the current
// process time zone. Exports run(file) -> number of failures.
const fs = require('fs');
const vm = require('vm');

const RealDate = Date;

// Sample data in the meetings.json format (not the real file).
const meetings = [
  { date: '2026-12-02', book: 'Book A', host: 'Ann' },
  { date: '2026-12-09', book: 'Book B', host: 'Ben' },
  { date: '2027-01-13', book: 'Book C', host: 'Cy' },
];

function ctxAt(src, nowIso) {
  class FakeDate extends RealDate {
    constructor(...a) { if (a.length === 0) super(nowIso); else super(...a); }
    static now() { return new RealDate(nowIso).getTime(); }
  }
  const ctx = {
    Date: FakeDate, Intl, console,
    fetch: () => Promise.resolve({ json: async () => ({ meetings: [] }) }),
    document: { getElementById: () => null },
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx;
}

function run(file) {
  const src = fs.readFileSync(file, 'utf8');
  let pass = 0, fail = 0;
  const check = (label, got, want) => {
    const ok = got === want;
    ok ? pass++ : fail++;
    console.log(`  ${ok ? 'PASS' : 'FAIL'} ${label}${ok ? '' : `\n       got:  ${got}\n       want: ${want}`}`);
  };

  // 1. Display: the calendar date as written must come out the same everywhere.
  {
    const c = ctxAt(src, '2026-12-01T12:00:00Z');
    check('formatDate 2026-12-09 -> Wednesday, December 9', c.formatDate('2026-12-09'), 'Wednesday, December 9');
    check('formatDate 2026-12-02 -> Wednesday, December 2', c.formatDate('2026-12-02'), 'Wednesday, December 2');
  }

  // 2. Next-meeting box. Eastern is UTC-5 in December (EST). Expected next
  // meeting is the first one whose calendar date is today (Eastern) or later.
  const moments = [
    ['Dec 8 07:00 ET (day before)',           '2026-12-08T12:00:00Z', 'Book B'],
    ['Dec 8 20:00 ET (evening before)',       '2026-12-09T01:00:00Z', 'Book B'],
    ['Dec 9 00:30 ET (meeting day start)',    '2026-12-09T05:30:00Z', 'Book B'],
    ['Dec 9 19:30 ET (during meeting)',       '2026-12-10T00:30:00Z', 'Book B'],
    ['Dec 9 23:59 ET (last minute of day)',   '2026-12-10T04:59:00Z', 'Book B'],
    ['Dec 10 00:00 ET (day over)',            '2026-12-10T05:00:00Z', 'Book C'],
    ['Dec 10 00:05 ET (just after midnight)', '2026-12-10T05:05:00Z', 'Book C'],
  ];
  for (const [label, now, want] of moments) {
    const c = ctxAt(src, now);
    const el = { innerHTML: '', textContent: '' };
    c.renderNext(meetings, el);
    const text = el.innerHTML || el.textContent;
    const book = (text.match(/<strong>([^<]*)<\/strong>/) || [])[1];
    check(`next box ${label}`, book, want);
  }

  // 3. After the last meeting.
  {
    const c = ctxAt(src, '2027-02-01T12:00:00Z');
    const el = { innerHTML: '', textContent: '' };
    c.renderNext(meetings, el);
    check('next box after all meetings', el.textContent, 'No meetings scheduled yet.');
  }
  console.log(`  -- ${pass} passed, ${fail} failed`);
  return fail;
}

module.exports = { run };
