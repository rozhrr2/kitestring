// renders meetings list + next meeting box
// loaded from index.html and meetings.html

// Meeting dates in meetings.json are plain calendar days ("2026-12-09") in the
// club's timezone. They are shown exactly as written to every viewer, and the
// "next meeting" box follows the club's calendar, not the viewer's.
const CLUB_TIMEZONE = 'America/New_York';

async function loadMeetings() {
  const res = await fetch('/meetings.json');
  const data = await res.json();
  return data.meetings.sort((a, b) => a.date.localeCompare(b.date));
}

function formatDate(iso) {
  // new Date("2026-12-09") means midnight UTC, which is still the 8th in the
  // US. Pin the formatting to UTC too, so the day never shifts.
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso).trim());
  if (!m) return iso; // typo in meetings.json: show it as typed
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
}

// Today's date where the club meets, as "YYYY-MM-DD".
function clubToday() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: CLUB_TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const get = type => parts.find(p => p.type === type).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function renderList(meetings, el) {
  el.innerHTML = meetings.map(m =>
    `<li><strong>${formatDate(m.date)}</strong> — ${m.book} (${m.host})</li>`
  ).join('');
}

function renderNext(meetings, el) {
  // A meeting stays "next" through the end of its own day, club time.
  const today = clubToday();
  const next = meetings.find(m => m.date >= today);
  if (!next) { el.textContent = 'No meetings scheduled yet.'; return; }
  el.innerHTML = `Next up: <strong>${next.book}</strong> on ${formatDate(next.date)}`;
}

loadMeetings().then(ms => {
  const list = document.getElementById('meeting-list');
  const nextBox = document.getElementById('next-meeting');
  if (list) renderList(ms, list);
  if (nextBox) renderNext(ms, nextBox);
});
