// renders meetings list + next meeting box
// loaded from index.html and meetings.html

// Meetings are online at 7pm Eastern, so "today" for the club is the Eastern day.
const CLUB_TZ = 'America/New_York';

async function loadMeetings() {
  const res = await fetch('/meetings.json');
  const data = await res.json();
  return data.meetings.sort((a, b) => a.date.localeCompare(b.date));
}

// Dates in meetings.json ("2026-12-09") are calendar days, not moments in time.
// Show them exactly as written, the same for every viewer in every time zone.
function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
}

// Today's date in the club's time zone, as "YYYY-MM-DD" to match meetings.json.
function clubToday() {
  const p = {};
  new Intl.DateTimeFormat('en-US', {
    timeZone: CLUB_TZ, year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date()).forEach(x => { p[x.type] = x.value; });
  return `${p.year}-${p.month}-${p.day}`;
}

function renderList(meetings, el) {
  el.innerHTML = meetings.map(m =>
    `<li><strong>${formatDate(m.date)}</strong> — ${m.book} (${m.host})</li>`
  ).join('');
}

// A meeting stays "next" through the end of its day in Eastern time.
function renderNext(meetings, el) {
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
