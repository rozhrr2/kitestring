// Test harness for material/site.js. Scratch file; delete the _check folder when done.
const fs = require('fs');

const SITE = process.argv[2];
const src = fs.readFileSync(SITE, 'utf8');
// Keep only the pure functions (drop the browser-only loader at the bottom).
const cut = src.indexOf('loadMeetings().then');
const pure = src.slice(0, cut);

const RealDate = Date;
let fixedMs = null;
class FakeDate extends RealDate {
  constructor(...a) {
    if (a.length === 0 && fixedMs !== null) super(fixedMs);
    else super(...a);
  }
  static now() { return fixedMs !== null ? fixedMs : RealDate.now(); }
}

function load() {
  const factory = new Function('Date', 'fetch', 'document',
    pure + '\nreturn { formatDate, renderList, renderNext };');
  return factory(FakeDate, null, null);
}

const meetings = [
  { date: '2026-12-02', book: 'Past', host: 'x' },
  { date: '2026-12-09', book: 'Wed Book', host: 'y' },
  { date: '2026-12-16', book: 'Later', host: 'z' },
];

let failures = 0;
function check(label, ok, detail) {
  if (!ok) failures++;
  console.log((ok ? 'PASS ' : 'FAIL ') + label + (detail ? '  -> ' + detail : ''));
}

const TZS = ['America/New_York', 'America/Los_Angeles', 'Pacific/Honolulu',
  'Pacific/Pago_Pago', 'Europe/Lisbon', 'Europe/London', 'Asia/Tokyo',
  'Pacific/Kiritimati', 'UTC'];

const api = load();

for (const tz of TZS) {
  process.env.TZ = tz;
  fixedMs = null;
  const s = api.formatDate('2026-12-09');
  check(`formatDate 2026-12-09 in ${tz}`,
    s.startsWith('Wednesday') && s.includes('December 9'), s);
}

// Next-meeting checks. "now" is a UTC instant; the same instant is checked
// under several viewer time zones, since the box should not depend on them.
const nowCases = [
  // [label, UTC instant, expected next meeting]
  ['Dec 8 noon ET', '2026-12-08T17:00:00Z', 'Wed Book'],
  ['Dec 8 11:30pm ET (Dec 9 UTC)', '2026-12-09T04:30:00Z', 'Wed Book'],
  ['Dec 9 10am ET (meeting day)', '2026-12-09T15:00:00Z', 'Wed Book'],
  ['Dec 9 11:59pm ET (still Dec 9 in ET)', '2026-12-10T04:59:00Z', 'Wed Book'],
  ['Dec 10 12:30am ET', '2026-12-10T05:30:00Z', 'Later'],
];
for (const tz of TZS) {
  for (const [label, iso, want] of nowCases) {
    process.env.TZ = tz;
    fixedMs = new RealDate(iso).getTime();
    const el = { innerHTML: '', textContent: '' };
    api.renderNext(meetings, el);
    const got = el.innerHTML || el.textContent;
    check(`next box: ${label} [viewer ${tz}]`, got.includes(want), got);
  }
}

// No future meetings.
process.env.TZ = 'America/New_York';
fixedMs = new RealDate('2027-01-05T12:00:00Z').getTime();
const el2 = { innerHTML: '', textContent: '' };
api.renderNext(meetings, el2);
check('no future meetings shows message', el2.textContent === 'No meetings scheduled yet.', el2.textContent);

console.log(failures === 0 ? '\nALL PASSED' : `\n${failures} FAILED`);
process.exit(failures ? 1 : 0);
