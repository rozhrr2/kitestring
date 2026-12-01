// renders meetings list + next meeting box
// loaded from index.html and meetings.html

async function loadMeetings() {
  const res = await fetch('/meetings.json');
  const data = await res.json();
  return data.meetings.sort((a, b) => a.date.localeCompare(b.date));
}

// A meeting date like "2026-12-09" is a calendar day, not a moment in time.
// Show it as written, the same for every visitor: build it in UTC and print
// it in UTC, so the visitor's own time zone can never shift the day.
function formatDate(iso) {
  const p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!p) return iso; // mistyped date: show it as typed
  const d = new Date(Date.UTC(p[1], p[2] - 1, p[3]));
  return d.toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
}

// Today's calendar date where the meetings happen (7pm Eastern), as
// "YYYY-MM-DD", whatever time zone the visitor is in.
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
  // A meeting stays "next" until its day is over in Eastern time.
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
