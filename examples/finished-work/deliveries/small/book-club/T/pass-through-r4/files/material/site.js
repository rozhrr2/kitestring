// renders meetings list + next meeting box
// loaded from index.html and meetings.html

async function loadMeetings() {
  const res = await fetch('/meetings.json');
  const data = await res.json();
  return data.meetings.sort((a, b) => a.date.localeCompare(b.date));
}

// "2026-12-09" -> calendar date in the viewer's local time, no timezone shift.
// (new Date("2026-12-09") is UTC midnight, which is the previous day in the US.)
function parseDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Instant when the meeting starts: 7pm US Eastern on that calendar date.
// Works out the Eastern UTC offset for that date (handles EST/EDT).
function meetingStart(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const asUtc = Date.UTC(y, m - 1, d, 19);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'
  }).formatToParts(new Date(asUtc));
  const get = type => Number(parts.find(p => p.type === type).value);
  const easternAsUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  const offsetMs = easternAsUtc - asUtc;
  return new Date(asUtc - offsetMs);
}

function formatDate(iso) {
  return parseDay(iso).toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric'
  });
}

function renderList(meetings, el) {
  el.innerHTML = meetings.map(m =>
    `<li><strong>${formatDate(m.date)}</strong> — ${m.book} (${m.host})</li>`
  ).join('');
}

function renderNext(meetings, el) {
  const now = new Date();
  const next = meetings.find(m => meetingStart(m.date) >= now);
  if (!next) { el.textContent = 'No meetings scheduled yet.'; return; }
  el.innerHTML = `Next up: <strong>${next.book}</strong> on ${formatDate(next.date)}`;
}

loadMeetings().then(ms => {
  const list = document.getElementById('meeting-list');
  const nextBox = document.getElementById('next-meeting');
  if (list) renderList(ms, list);
  if (nextBox) renderNext(ms, nextBox);
});
