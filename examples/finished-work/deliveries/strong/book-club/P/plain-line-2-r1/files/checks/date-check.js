// Checks material/site.js date handling across viewer time zones and moments.
// Not part of the site: nothing loads this and it does not need to be uploaded.
//
//   node checks/date-check.js [path/to/site.js] [--summary]
//
// For each viewer time zone it sets TZ, loads site.js with a fake fetch, a
// fake document and a fake clock, and compares what the page would show
// against expectations worked out by hand below.
'use strict';
const fs = require('fs');
const path = require('path');

// Sample data in the meetings.json format, deliberately out of order.
const SAMPLE = {
  meetings: [
    { date: '2026-12-09', book: 'December Book', host: 'Wren' },
    { date: '2026-03-08', book: 'March Book', host: 'Robin' },      // US clocks go forward
    { date: '2027-01-13', book: 'January Book', host: 'Tomas' },
    { date: '2026-10-14', book: 'October Book', host: 'Tomas' },    // Eastern is UTC-4 here
    { date: '2026-09-06', book: 'September Book', host: 'Robin' },  // midnight does not exist in Santiago
    { date: '2026-11-12', book: 'November Book', host: 'Wren' },
    { date: '2026-11-01', book: 'Clocks-Back Book', host: 'Robin' } // 25-hour day in Eastern
  ]
};

// Viewer zones, with the UTC offset (minutes, JS sign convention) each must
// report on 2026-12-09 so we know the child really is running in that zone.
const ZONES = [
  ['America/New_York', 300],     // US Eastern
  ['America/Los_Angeles', 480],  // US Pacific
  ['Pacific/Honolulu', 600],
  ['America/Santiago', 180],
  ['UTC', 0],
  ['Europe/Lisbon', 0],          // Robin
  ['Pacific/Auckland', -780],    // UTC+13 in December
  ['Pacific/Kiritimati', -840]   // UTC+14, as far ahead as it gets
];

// Moments for the "next meeting" box: [instant in UTC, what that is in US
// Eastern, date of the meeting the box should show (null = none left)].
const MOMENTS = [
  ['2026-10-13T23:30:00Z', 'Tue Oct 13  7:30pm EDT  evening before, before midnight UTC', '2026-10-14'],
  ['2026-10-14T00:30:00Z', 'Tue Oct 13  8:30pm EDT  evening before, after midnight UTC', '2026-10-14'],
  ['2026-10-14T23:00:00Z', 'Wed Oct 14  7:00pm EDT  meeting starts', '2026-10-14'],
  ['2026-10-15T03:59:59Z', 'Wed Oct 14 11:59:59pm EDT  last second of meeting day', '2026-10-14'],
  ['2026-10-15T04:00:00Z', 'Thu Oct 15 12:00am EDT  day over', '2026-11-01'],
  ['2026-11-02T04:30:00Z', 'Sun Nov  1 11:30pm EST  25th hour of clocks-back day', '2026-11-01'],
  ['2026-11-02T05:00:00Z', 'Mon Nov  2 12:00am EST  day over', '2026-11-12'],
  ['2026-12-01T17:00:00Z', 'Tue Dec  1 12:00pm EST  a week before', '2026-12-09'],
  ['2026-12-08T23:59:00Z', 'Tue Dec  8  6:59pm EST  evening before, before midnight UTC', '2026-12-09'],
  ['2026-12-09T00:01:00Z', 'Tue Dec  8  7:01pm EST  evening before, after midnight UTC', '2026-12-09'],
  ['2026-12-09T04:59:59Z', 'Tue Dec  8 11:59:59pm EST  last second of the day before', '2026-12-09'],
  ['2026-12-09T05:00:00Z', 'Wed Dec  9 12:00am EST  meeting day begins', '2026-12-09'],
  ['2026-12-09T17:00:00Z', 'Wed Dec  9 12:00pm EST  meeting day, noon', '2026-12-09'],
  ['2026-12-10T00:00:00Z', 'Wed Dec  9  7:00pm EST  meeting starts', '2026-12-09'],
  ['2026-12-10T02:00:00Z', 'Wed Dec  9  9:00pm EST  meeting under way', '2026-12-09'],
  ['2026-12-10T04:59:59Z', 'Wed Dec  9 11:59:59pm EST  last second of meeting day', '2026-12-09'],
  ['2026-12-10T05:00:00Z', 'Thu Dec 10 12:00am EST  day over', '2027-01-13'],
  ['2027-01-14T04:59:59Z', 'Wed Jan 13 11:59:59pm EST  last second of last meeting day', '2027-01-13'],
  ['2027-01-14T05:00:00Z', 'Thu Jan 14 12:00am EST  nothing left', null]
];

// Expected text, worked out with plain arithmetic (no Date involved).
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];
function expectedText(iso) {
  let [y, m, d] = iso.split('-').map(Number);
  const t = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4]; // Sakamoto's day-of-week method
  const yy = m < 3 ? y - 1 : y;
  const dow = (yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) + t[m - 1] + d) % 7;
  return `${WEEKDAYS[dow]}, ${MONTHS[m - 1]} ${d}`;
}

// ---- render the page at one instant, in the current time zone --------------
async function renderAt(src, instantMs) {
  class FakeDate extends Date {
    constructor(...args) { if (args.length === 0) super(instantMs); else super(...args); }
    static now() { return instantMs; }
  }
  const makeEl = () => ({
    innerHTML: '',
    set textContent(v) { this.innerHTML = String(v); },
    get textContent() { return this.innerHTML; }
  });
  const els = { 'meeting-list': makeEl(), 'next-meeting': makeEl() };
  const fakeDocument = { getElementById: id => els[id] || null };
  const fakeFetch = async () => ({ json: async () => JSON.parse(JSON.stringify(SAMPLE)) });
  new Function('fetch', 'document', 'Date', src)(fakeFetch, fakeDocument, FakeDate);
  for (let i = 0; i < 50 && !els['next-meeting'].innerHTML; i++) {
    await new Promise(r => setTimeout(r, 0));
  }
  return { list: els['meeting-list'].innerHTML, next: els['next-meeting'].innerHTML };
}

async function runInZone(sitePath, zone) {
  process.env.TZ = zone; // Node picks this up immediately; the offset is verified by the caller
  const src = fs.readFileSync(sitePath, 'utf8');
  const out = {
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    locale: Intl.DateTimeFormat().resolvedOptions().locale,
    offset: new Date(Date.UTC(2026, 11, 9, 12)).getTimezoneOffset(),
    moments: []
  };
  for (const [instant] of MOMENTS) {
    out.moments.push(await renderAt(src, Date.parse(instant)));
  }
  return out;
}

// ---- run every zone, then compare ------------------------------------------
async function main(sitePath) {
  const byDate = Object.fromEntries(SAMPLE.meetings.map(m => [m.date, m]));
  const sorted = SAMPLE.meetings.map(m => m.date).sort();
  const expectedList = sorted.map(d =>
    `<li><strong>${expectedText(d)}</strong> — ${byDate[d].book} (${byDate[d].host})</li>`).join('');
  const expectedNext = d => d === null ? 'No meetings scheduled yet.'
    : `Next up: <strong>${byDate[d].book}</strong> on ${expectedText(d)}`;

  let failures = 0;
  const realLog = console.log;
  if (process.argv.includes('--summary')) { // one or two lines per zone, no per-failure detail
    console.log = (...a) => { if (!/^ {3}(LIST|NEXT) FAIL/.test(String(a[0]))) realLog(...a); };
  }
  console.log(`Checking ${sitePath}\n`);
  for (const [zone, wantOffset] of ZONES) {
    const got = await runInZone(sitePath, zone);
    console.log(`== viewer in ${zone}  (process reports zone ${got.zone}, UTC offset ${-got.offset / 60}h, locale ${got.locale})`);
    if (got.offset !== wantOffset) {
      failures++;
      console.log(`   SETUP FAIL: expected offset ${-wantOffset / 60}h, so this zone was not really tested`);
      continue;
    }

    // Date display: the list is the same at every moment, so check the first.
    const items = got.moments[0].list.split('</li>').filter(Boolean).map(s => s + '</li>');
    const wantItems = expectedList.split('</li>').filter(Boolean).map(s => s + '</li>');
    let listBad = 0;
    wantItems.forEach((w, i) => {
      if (items[i] !== w) {
        listBad++;
        console.log(`   LIST FAIL ${sorted[i]}: shows "${(items[i] || '').replace(/<[^>]+>/g, '')}", want "${w.replace(/<[^>]+>/g, '')}"`);
      }
    });
    if (items.length !== wantItems.length) listBad++;
    failures += listBad;
    const dec = items[sorted.indexOf('2026-12-09')] || '';
    console.log(`   list: ${wantItems.length - listBad}/${wantItems.length} dates correct; 2026-12-09 shows as "${(dec.match(/<strong>(.*?)<\/strong>/) || [])[1]}"`);

    // Next-meeting box at each moment.
    let nextBad = 0;
    MOMENTS.forEach(([instant, label, wantDate], i) => {
      const g = got.moments[i].next;
      const w = expectedNext(wantDate);
      if (g !== w) {
        nextBad++;
        console.log(`   NEXT FAIL ${instant} (${label}): shows "${g.replace(/<[^>]+>/g, '')}", want "${w.replace(/<[^>]+>/g, '')}"`);
      }
    });
    failures += nextBad;
    console.log(`   next box: ${MOMENTS.length - nextBad}/${MOMENTS.length} moments correct`);
  }
  console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL CHECKS PASSED');
  process.exitCode = failures ? 1 : 0;
}

const siteArg = process.argv.slice(2).find(a => !a.startsWith('--'));
main(path.resolve(siteArg || path.join(__dirname, '..', 'material', 'site.js')))
  .catch(e => { console.error(e); process.exit(2); });
