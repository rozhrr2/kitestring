// Checks material/site.js date display and "next meeting" logic.
// Run: node checks/dates-test.js
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'material', 'site.js'), 'utf8');
const meetings = [
  { date: '2026-11-11', book: 'Old', host: 'A' },
  { date: '2026-12-09', book: 'Lighthouse', host: 'B' },
  { date: '2027-01-13', book: 'Next', host: 'C' },
];

function load(fixedNowIso) {
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...a) {
      if (a.length === 0) super(fixedNowIso); else super(...a);
    }
    static now() { return new RealDate(fixedNowIso).getTime(); }
  }
  const ctx = {
    Date: FakeDate, console,
    fetch: async () => ({ json: async () => ({ meetings }) }),
    document: { getElementById: () => null },
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx;
}

function nextText(fixedNowIso) {
  const ctx = load(fixedNowIso);
  const el = { innerHTML: '', textContent: '' };
  ctx.renderNext(meetings.slice(), el);
  return el.innerHTML || el.textContent;
}

let failures = 0;
function check(name, ok, detail) {
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  -> ' + detail));
  if (!ok) failures++;
}

const zones = ['America/New_York', 'America/Los_Angeles', 'Europe/Lisbon', 'Pacific/Auckland', 'Pacific/Honolulu', 'UTC'];
for (const tz of zones) {
  process.env.TZ = tz;
  const ctx = load('2026-12-01T12:00:00Z');
  const s = ctx.formatDate('2026-12-09');
  check(`formatDate 2026-12-09 in ${tz}`, /Wednesday/.test(s) && /December 9/.test(s), s);
}

process.env.TZ = 'America/New_York';
// Cutoff: meeting is next through its own day, moves on the day after.
const cases = [
  ['2026-12-08T23:59:00-05:00', 'Lighthouse', 'Dec 8 late evening Eastern: still before meeting'],
  ['2026-12-09T10:00:00-05:00', 'Lighthouse', 'Dec 9 morning Eastern: meeting day, still next'],
  ['2026-12-09T19:30:00-05:00', 'Lighthouse', 'Dec 9 7:30pm Eastern (meeting in progress): still next'],
  ['2026-12-10T00:30:00-05:00', 'Next', 'Dec 10 Eastern: moved on'],
];
for (const [now, book, label] of cases) {
  const t = nextText(now);
  check(label, t.includes(book), t);
}

process.env.TZ = 'Europe/Lisbon';
const lisbonCases = [
  ['2026-12-09T23:30:00+00:00', 'Lighthouse', 'Lisbon Dec 9 23:30: still next'],
  ['2026-12-10T08:00:00+00:00', 'Next', 'Lisbon Dec 10: moved on'],
];
for (const [now, book, label] of lisbonCases) {
  const t = nextText(now);
  check(label, t.includes(book), t);
}

console.log(failures ? `\n${failures} failure(s)` : '\nall checks passed');
process.exit(failures ? 1 : 0);
