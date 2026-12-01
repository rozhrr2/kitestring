// renders meetings list + next meeting box
// loaded from index.html and meetings.html

async function loadMeetings() {
  const res = await fetch('/meetings.json');
  const data = await res.json();
  return data.meetings.sort((a, b) => a.date.localeCompare(b.date));
}

// "2026-12-09" -> a Date at UTC midnight of that calendar day.
// (new Date("2026-12-09") is also UTC midnight, but formatting it in a
// US time zone shows the previous day, which is the bug.)
function parseDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatDate(iso) {
  // format in UTC so the calendar day is shown exactly as written
  return parseDay(iso).toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
}

function renderList(meetings, el) {
  el.innerHTML = meetings.map(m =>
    `<li><strong>${formatDate(m.date)}</strong> — ${m.book} (${m.host})</li>`
  ).join('');
}

function renderNext(meetings, el) {
  // meetings are at 7pm Eastern, so "today" means today's date in Eastern time
  // (en-CA formats as YYYY-MM-DD, which sorts correctly as a string)
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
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
