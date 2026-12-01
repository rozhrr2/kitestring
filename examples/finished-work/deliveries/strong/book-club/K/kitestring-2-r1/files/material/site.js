// renders meetings list + next meeting box
// loaded from index.html and meetings.html

async function loadMeetings() {
  const res = await fetch('/meetings.json');
  const data = await res.json();
  return data.meetings.sort((a, b) => a.date.localeCompare(b.date));
}

// A meeting date like "2026-12-09" is a calendar day, not a moment in time.
// Everyone sees the day as written in meetings.json, whatever their timezone,
// so the site matches the group chat. (new Date("2026-12-09") is midnight UTC,
// which is still the 8th anywhere west of UTC, hence timeZone: 'UTC' below.)
function formatDate(iso) {
  const p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!p) return iso; // not YYYY-MM-DD: show it as typed rather than guess
  const d = new Date(Date.UTC(+p[1], +p[2] - 1, +p[3]));
  return d.toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
}

// Today's date as "YYYY-MM-DD" where the club meets (7pm US Eastern).
function clubToday() {
  const p = {};
  new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date()).forEach(x => { p[x.type] = x.value; });
  return `${p.year}-${p.month}-${p.day}`;
}

function renderList(meetings, el) {
  el.innerHTML = meetings.map(m =>
    `<li><strong>${formatDate(m.date)}</strong> — ${m.book} (${m.host})</li>`
  ).join('');
}

function renderNext(meetings, el) {
  // A meeting stays "next" through the end of its own day, US Eastern time.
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
