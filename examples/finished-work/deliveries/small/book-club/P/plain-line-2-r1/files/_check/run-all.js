// Runs the harness once per viewer time zone, in one process by changing
// process.env.TZ (Node applies a runtime TZ change). Usage: node _check/run-all.js <site.js>
const { run } = require('./check.js');
const site = process.argv[2];
const zones = [
  'America/New_York',     // US Eastern
  'America/Los_Angeles',  // US Pacific
  'Europe/Lisbon',        // Lisbon
  'Pacific/Kiritimati',   // well ahead of UTC (+14)
  'UTC',
];
let bad = 0;
for (const tz of zones) {
  process.env.TZ = tz;
  console.log(`== viewer TZ=${tz} (Date offset now: ${new Date('2026-12-09T00:00:00Z').getTimezoneOffset()} min)`);
  if (run(site) > 0) bad++;
}
console.log(bad ? `\nZONES WITH FAILURES: ${bad}` : '\nALL ZONES PASSED');
process.exitCode = bad ? 1 : 0;
