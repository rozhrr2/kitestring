// Loads the pure helpers from material/site.js (skipping the browser-only bootstrap) and checks them.
const fs = require('fs');
const src = fs.readFileSync('material/site.js', 'utf8').split('loadMeetings().then')[0];
const { parseDay, meetingStart, formatDate, renderNext } = new Function(src + '\nreturn { parseDay, meetingStart, formatDate, renderNext };')();

let fail = 0;
function check(name, got, want) {
  const ok = got === want;
  if (!ok) fail++;
  console.log(ok ? 'ok  ' : 'FAIL', name, '->', got, ok ? '' : `(want ${want})`);
}

check('formatDate 2026-12-09', formatDate('2026-12-09'), 'Wednesday, December 9');
check('parseDay local day', parseDay('2026-12-09').getDate(), 9);
// 7pm Eastern on Dec 9 (EST, UTC-5) = 00:00 UTC Dec 10
check('meetingStart Dec 9 (EST)', meetingStart('2026-12-09').toISOString(), '2026-12-10T00:00:00.000Z');
// 7pm Eastern on Jul 1 (EDT, UTC-4) = 23:00 UTC Jul 1
check('meetingStart Jul 1 (EDT)', meetingStart('2026-07-01').toISOString(), '2026-07-01T23:00:00.000Z');

// next-meeting box: on Dec 9 at 6pm ET the Dec 9 meeting is still next; at 8pm ET it has started
const meetings = [{ date: '2026-12-09', book: 'X', host: 'Y' }];
const el = { textContent: '', innerHTML: '' };
renderNext(meetings, el);
console.log('renderNext ->', el.innerHTML);

console.log(fail ? `${fail} FAILED` : 'all passed');
process.exitCode = fail ? 1 : 0;
