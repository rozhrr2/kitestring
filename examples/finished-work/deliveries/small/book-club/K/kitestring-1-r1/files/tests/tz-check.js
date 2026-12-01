// Usage: node tests/tz-check.js <path-to-site.js>
// Loads the real site.js functions (with stubbed fetch/document) and runs them
// under several time zones by assigning process.env.TZ at runtime.
const fs = require('fs');

const file = process.argv[2];
const src = fs.readFileSync(file, 'utf8');
const meetings = [
  { date: '2026-12-02', book: 'A', host: 'x' },
  { date: '2026-12-09', book: 'B', host: 'y' },
  { date: '2026-12-16', book: 'C', host: 'z' },
];

const RealDate = Date;
let fixedNow = null;
global.Date = class extends RealDate {
  constructor(...a) { if (a.length === 0 && fixedNow !== null) super(fixedNow); else super(...a); }
  static now() { return fixedNow !== null ? fixedNow : RealDate.now(); }
};

const stubDocument = { getElementById: () => null };
const stubFetch = async () => ({ json: async () => ({ meetings }) });
const api = new Function('fetch', 'document', src + '\n;return { formatDate, renderNext, renderList };')(stubFetch, stubDocument);

const tzs = ['America/Los_Angeles', 'America/New_York', 'Europe/Lisbon', 'Asia/Tokyo', 'UTC'];
const nows = [
  ['real clock', null],
  ['Tue 8 Dec 12:00 ET', '2026-12-08T12:00:00-05:00'],
  ['Wed 9 Dec 12:00 ET', '2026-12-09T12:00:00-05:00'],
  ['Wed 9 Dec 23:30 ET', '2026-12-09T23:30:00-05:00'],
];
for (const tz of tzs) {
  process.env.TZ = tz;
  console.log(`\n== TZ=${tz}`);
  console.log('  formatDate:', meetings.map(m => api.formatDate(m.date)).join(' | '));
  for (const [label, iso] of nows) {
    fixedNow = iso ? new RealDate(iso).getTime() : null;
    const el = { innerHTML: '', textContent: '' };
    api.renderNext(meetings, el);
    console.log(`  next @ ${label}: ${el.innerHTML || el.textContent}`);
  }
  fixedNow = null;
}
