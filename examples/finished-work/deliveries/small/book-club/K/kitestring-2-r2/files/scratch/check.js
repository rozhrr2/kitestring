const fs = require('fs');
const vm = require('vm');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'material', 'site.js'), 'utf8');
const meetings = [
  { date: '2026-12-16', book: 'B', host: 'Y' },
  { date: '2026-12-09', book: 'A', host: 'X' },
];

function run(tz, fakeNowIso) {
  process.env.TZ = tz;
  const fakeNow = fakeNowIso ? new Date(fakeNowIso).getTime() : null;
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...a) {
      if (a.length === 0 && fakeNow !== null) super(fakeNow);
      else super(...a);
    }
  }
  const els = {};
  const ctx = {
    Date: FakeDate, Intl, console,
    fetch: async () => ({ json: async () => ({ meetings: JSON.parse(JSON.stringify(meetings)) }) }),
    document: { getElementById: id => (els[id] ||= { innerHTML: '', textContent: '' }) },
  };
  vm.createContext(ctx);
  vm.runInContext(src + '\n;this.__t={formatDate,renderNext,todayEastern,parseDate};', ctx);
  return ctx.__t;
}

let fails = 0;
function check(name, got, want) {
  const ok = got === want || (want instanceof RegExp && want.test(got));
  if (!ok) fails++;
  console.log(ok ? 'PASS' : 'FAIL', name, '=>', got, ok ? '' : `(want ${want})`);
}

for (const tz of ['America/New_York', 'America/Los_Angeles', 'Pacific/Honolulu', 'Europe/Lisbon', 'Asia/Tokyo', 'UTC']) {
  const t = run(tz, null);
  check(`[${tz}] formatDate 2026-12-09`, t.formatDate('2026-12-09'), /Wednesday.*December 9/);
  check(`[${tz}] formatDate 2026-12-08 is Tuesday`, t.formatDate('2026-12-08'), /Tuesday.*December 8/);
}

// "next meeting" cutoff, using club (Eastern) calendar day
const cases = [
  ['Dec 8 noon ET -> Dec 9 is next', '2026-12-08T17:00:00Z', '2026-12-09'],
  ['Dec 9 6pm ET (meeting evening) -> still Dec 9', '2026-12-09T23:00:00Z', '2026-12-09'],
  ['Dec 9 11:30pm ET -> still Dec 9', '2026-12-10T04:30:00Z', '2026-12-09'],
  ['Dec 10 12:30am ET -> moves to Dec 16', '2026-12-10T05:30:00Z', '2026-12-16'],
];
for (const tz of ['America/New_York', 'Europe/Lisbon', 'Pacific/Honolulu', 'Asia/Tokyo']) {
  for (const [name, now, wantDate] of cases) {
    const t = run(tz, now);
    const el = { innerHTML: '', textContent: '' };
    const ctx = {};
    // renderNext writes into el; use the returned HTML to find the meeting
    const html = (() => {
      const RealDate = Date;
      const out = { innerHTML: '' };
      t.renderNext(meetings.slice().sort((a, b) => a.date.localeCompare(b.date)), out);
      return out.innerHTML;
    })();
    const wantBook = wantDate === '2026-12-09' ? 'A' : 'B';
    check(`[${tz}] ${name}`, html, new RegExp(`<strong>${wantBook}</strong>`));
  }
  check(`[${tz}] todayEastern at Dec 10 02:00 UTC is 2026-12-09`,
    run(tz, '2026-12-10T02:00:00Z').todayEastern(), '2026-12-09');
}

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
