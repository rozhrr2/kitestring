// Throwaway check for material/site.js. Not part of the project.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SRC = path.join(__dirname, '..', 'material', 'site.js');
let src = fs.readFileSync(SRC, 'utf8');
// Drop the browser-only loader at the bottom; keep the helper functions.
src = src.slice(0, src.indexOf('loadMeetings().then'));
src += '\n;this.formatDate = formatDate; this.renderNext = renderNext; this.renderList = renderList;';

// Fake clock: "new Date()" with no args returns the fixed instant.
let NOW = 0;
class FakeDate extends Date {
  constructor(...a) { if (a.length === 0) super(NOW); else super(...a); }
}

function load() {
  const ctx = { Date: FakeDate, Intl, console };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx;
}

const MEETINGS = [
  { date: '2026-10-14', book: 'Old Book', host: 'Ana' },
  { date: '2026-12-09', book: 'Target Book', host: 'Robin' },
  { date: '2027-01-13', book: 'Next Book', host: 'Tomas' },
];

// Eastern wall-clock time -> UTC instant (handles EST/EDT).
function easternToUtc(y, mo, d, h, mi) {
  let guess = Date.UTC(y, mo - 1, d, h, mi);
  for (let i = 0; i < 2; i++) {
    const p = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'
    }).formatToParts(new Date(guess));
    const g = t => Number(p.find(x => x.type === t).value);
    const asIfUtc = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'));
    guess += Date.UTC(y, mo - 1, d, h, mi) - asIfUtc;
  }
  return guess;
}

let fails = 0;
function check(label, got, want) {
  const ok = got === want;
  if (!ok) fails++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}\n        got:  ${got}\n        want: ${want}`);
}

function renderNextText(ctx, meetings) {
  let text = '';
  const el = { set innerHTML(v) { text = v; }, set textContent(v) { text = v; } };
  ctx.renderNext(meetings, el);
  return text;
}

const ZONES = ['America/New_York', 'America/Los_Angeles', 'Europe/Lisbon', 'Asia/Tokyo', 'Pacific/Kiritimati', 'Pacific/Pago_Pago'];

console.log('== Date rendering per viewer timezone ==');
for (const tz of ZONES) {
  process.env.TZ = tz;
  const ctx = load();
  NOW = easternToUtc(2026, 12, 1, 12, 0);
  check(`2026-12-09 in ${tz}`, ctx.formatDate('2026-12-09'), 'Wednesday, December 9');
}

console.log('\n== Next-meeting selection, per viewer timezone ==');
const cases = [
  ['Dec 8 Eastern 7pm',        [2026, 12, 8, 19, 0],  'Target Book'],
  ['Dec 8 Eastern 11:59pm',    [2026, 12, 8, 23, 59], 'Target Book'],
  ['Dec 9 Eastern midday',     [2026, 12, 9, 12, 0],  'Target Book'],
  ['Dec 9 Eastern 11pm',       [2026, 12, 9, 23, 0],  'Target Book'],
  ['Dec 9 Eastern 11:59:59pm', [2026, 12, 9, 23, 59], 'Target Book'],
  ['Dec 10 Eastern 12:00am',   [2026, 12, 10, 0, 0],  'Next Book'],
  ['Dec 10 Eastern midday',    [2026, 12, 10, 12, 0], 'Next Book'],
];
for (const tz of ['America/Los_Angeles', 'Asia/Tokyo']) {
  process.env.TZ = tz;
  for (const [label, [y, mo, d, h, mi], want] of cases) {
    const ctx = load();
    NOW = easternToUtc(y, mo, d, h, mi);
    const text = renderNextText(ctx, MEETINGS);
    const m = /<strong>(.*?)<\/strong>/.exec(text);
    check(`[${tz}] ${label}`, m ? m[1] : text, want);
  }
}

console.log('\n== Next-meeting after the last meeting ==');
{
  const ctx = load();
  NOW = easternToUtc(2027, 2, 1, 12, 0);
  check('after last meeting', renderNextText(ctx, MEETINGS), 'No meetings scheduled yet.');
}

console.log(`\n${fails === 0 ? 'ALL PASSED' : fails + ' FAILED'}`);
process.exitCode = fails ? 1 : 0;
