// Time zone check for material/site.js. Not part of the site.
//
//   node tz-check/check-dates.js [path/to/site.js]
//
// Loads site.js unmodified, as a fresh "page load" with a stubbed
// fetch/document, once per (viewer time zone, "now") pair, and compares what
// it renders with hand-written expectations. The viewer zone is switched by
// setting process.env.TZ, which Node applies at runtime; the first section
// verifies that the switch really took effect before anything else is trusted.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SAMPLE = {
  meetings: [ // deliberately out of order; site.js sorts
    { date: '2026-12-09', book: 'December Book', host: 'Wren' },
    { date: '2026-10-14', book: 'October Book', host: 'Tomas' },
    { date: '2027-01-13', book: 'January Book', host: 'Robin' },
    { date: '2026-11-11', book: 'November Book', host: 'Wren' },
  ],
};

const sitePath = path.resolve(process.argv[2] || path.join(__dirname, '..', 'material', 'site.js'));
const siteSrc = fs.readFileSync(sitePath, 'utf8');

// One simulated page load: viewer in `zone`, clock reading `nowIso`.
async function run(zone, nowIso) {
  process.env.TZ = zone;
  const fakeNow = Date.parse(nowIso);

  class FakeDate extends Date {
    constructor(...args) {
      if (args.length === 0) super(fakeNow); else super(...args);
    }
    static now() { return fakeNow; }
    // Pretend to be a US-English browser so expectations can be literal
    // strings. Only the *default locale* is pinned; the zone is left alone.
    toLocaleDateString(loc, opts) {
      return super.toLocaleDateString(loc === undefined ? 'en-US' : loc, opts);
    }
  }

  const els = { 'meeting-list': {}, 'next-meeting': {} };
  const sandbox = {
    Date: FakeDate,
    document: { getElementById: id => els[id] || null },
    fetch: async () => ({ json: async () => JSON.parse(JSON.stringify(SAMPLE)) }),
  };
  vm.runInNewContext(siteSrc, sandbox, { filename: sitePath });
  await new Promise(r => setTimeout(r, 5)); // let the async load + render finish

  const box = els['next-meeting'];
  return {
    zone: new Intl.DateTimeFormat().resolvedOptions().timeZone,
    offsetMin: new Date(fakeNow).getTimezoneOffset(),
    list: els['meeting-list'].innerHTML,
    next: box.innerHTML !== undefined ? box.innerHTML : box.textContent,
  };
}

const ZONES = [
  ['America/New_York', 'US Eastern', -5],
  ['America/Los_Angeles', 'US Pacific', -8],
  ['Europe/Lisbon', 'Lisbon', 0],
  ['Pacific/Auckland', 'Auckland', 13],
  ['Pacific/Kiritimati', 'furthest ahead of UTC', 14],
  ['Pacific/Pago_Pago', 'furthest behind UTC', -11],
];

const EXPECTED_LIST = [
  'Wednesday, October 14', 'Wednesday, November 11',
  'Wednesday, December 9', 'Wednesday, January 13',
];

// [UTC instant, what that is in US Eastern, expected "next meeting" box]
const DEC = 'Next up: <strong>December Book</strong> on Wednesday, December 9';
const JAN = 'Next up: <strong>January Book</strong> on Wednesday, January 13';
const OCT = 'Next up: <strong>October Book</strong> on Wednesday, October 14';
const NOV = 'Next up: <strong>November Book</strong> on Wednesday, November 11';
const MOMENTS = [
  ['2026-12-08T23:30:00Z', 'Tue Dec 8, 6:30pm EST  (evening before, pre midnight UTC)', DEC],
  ['2026-12-09T00:30:00Z', 'Tue Dec 8, 7:30pm EST  (evening before, past midnight UTC)', DEC],
  ['2026-12-09T04:59:59Z', 'Tue Dec 8, 11:59pm EST (last second before meeting day)', DEC],
  ['2026-12-09T05:00:00Z', 'Wed Dec 9, 12:00am EST (meeting day begins)', DEC],
  ['2026-12-09T17:00:00Z', 'Wed Dec 9, 12:00pm EST (meeting day, noon)', DEC],
  ['2026-12-10T00:00:00Z', 'Wed Dec 9, 7:00pm EST  (meeting starts)', DEC],
  ['2026-12-10T04:59:59Z', 'Wed Dec 9, 11:59pm EST (last second of meeting day)', DEC],
  ['2026-12-10T05:00:00Z', 'Thu Dec 10, 12:00am EST (day over)', JAN],
  ['2026-12-10T12:00:00Z', 'Thu Dec 10, 7:00am EST  (morning after)', JAN],
  // October is on daylight time: Eastern midnight is 04:00 UTC, not 05:00.
  ['2026-10-14T00:30:00Z', 'Tue Oct 13, 8:30pm EDT (evening before, past midnight UTC)', OCT],
  ['2026-10-14T23:00:00Z', 'Wed Oct 14, 7:00pm EDT (meeting starts)', OCT],
  ['2026-10-15T03:59:59Z', 'Wed Oct 14, 11:59pm EDT (last second of meeting day)', OCT],
  ['2026-10-15T04:00:00Z', 'Thu Oct 15, 12:00am EDT (day over)', NOV],
  ['2027-01-14T04:59:59Z', 'Wed Jan 13, 11:59pm EST (last meeting, last second)', JAN],
  ['2027-01-14T05:00:00Z', 'Thu Jan 14, 12:00am EST (nothing left)', 'No meetings scheduled yet.'],
];

(async () => {
  let fail = 0;
  const mark = ok => { if (!ok) fail++; return ok ? 'ok  ' : 'FAIL'; };

  console.log(`node ${process.version}, site.js under test: ${sitePath}\n`);

  console.log('== Harness sanity: does setting TZ actually change the viewer zone? ==');
  for (const [zone, label, decOffset] of ZONES) {
    const r = await run(zone, '2026-12-09T12:00:00Z');
    const ok = r.zone === zone && -r.offsetMin / 60 === decOffset;
    console.log(`${mark(ok)} ${zone.padEnd(20)} reports zone=${r.zone}, UTC${decOffset >= 0 ? '+' : ''}${-r.offsetMin / 60}h in Dec (${label})`);
  }

  console.log('\n== Meetings list: dates as each viewer sees them ==');
  console.log(`     expected everywhere:  ${EXPECTED_LIST.join(' | ')}`);
  for (const [zone] of ZONES) {
    const r = await run(zone, '2026-12-01T12:00:00Z');
    const got = [...r.list.matchAll(/<strong>(.*?)<\/strong>/g)].map(m => m[1]);
    const ok = JSON.stringify(got) === JSON.stringify(EXPECTED_LIST);
    console.log(`${mark(ok)} ${zone.padEnd(20)} ${got.join(' | ')}`);
  }

  console.log('\n== "Next meeting" box at edge moments, for every viewer zone ==');
  for (const [nowIso, eastern, expected] of MOMENTS) {
    console.log(`\n   now = ${nowIso}  =  ${eastern}`);
    console.log(`   expected: ${expected}`);
    for (const [zone] of ZONES) {
      const r = await run(zone, nowIso);
      const ok = r.next === expected;
      console.log(`   ${mark(ok)} ${zone.padEnd(20)}${ok ? '' : ' got: ' + r.next}`);
    }
  }

  console.log(`\n${fail === 0 ? 'ALL CHECKS PASSED' : fail + ' CHECK(S) FAILED'}`);
  process.exitCode = fail === 0 ? 0 : 1;
})();
