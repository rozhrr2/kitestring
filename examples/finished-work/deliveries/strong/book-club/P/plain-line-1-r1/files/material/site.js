// renders meetings list + next meeting box
// loaded from index.html and meetings.html

async function loadMeetings() {
  const res = await fetch('/meetings.json');
  const data = await res.json();
  return data.meetings.sort((a, b) => a.date.localeCompare(b.date));
}

// Dates in meetings.json are calendar days on the club's clock (US Eastern),
// not moments in time. They must never pass through the viewer's timezone.
const CLUB_TZ = 'America/New_York';

// Show the date exactly as written in meetings.json, for every viewer.
// Built and formatted in UTC so no timezone can shift the day.
function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
}

// Today's date on the club's clock as "YYYY-MM-DD", same shape as meetings.json.
function clubToday() {
  const p = {};
  new Intl.DateTimeFormat('en-US', {
    timeZone: CLUB_TZ, year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date()).forEach(({ type, value }) => { p[type] = value; });
  return `${p.year}-${p.month}-${p.day}`;
}

function renderList(meetings, el) {
  el.innerHTML = meetings.map(m =>
    `<li><strong>${formatDate(m.date)}</strong> — ${m.book} (${m.host})</li>`
  ).join('');
}

function renderNext(meetings, el) {
  // A meeting stays "next" through the end of its date in Eastern time.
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
