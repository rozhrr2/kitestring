// renders meetings list + next meeting box
// loaded from index.html and meetings.html

async function loadMeetings() {
  const res = await fetch('/meetings.json');
  const data = await res.json();
  return data.meetings.sort((a, b) => a.date.localeCompare(b.date));
}

// Dates in meetings.json ("2026-12-09") are calendar dates on the club's
// calendar, not moments in time. new Date("2026-12-09") means midnight UTC,
// which is still the 8th for anyone west of UTC, so never show or compare
// that in the viewer's own time zone.
const CLUB_TIME_ZONE = 'America/New_York'; // meetings are 7pm US Eastern

// "2026-12-09" -> "Wednesday, December 9", the same for every visitor.
function formatDate(iso) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!parts) return iso; // not a date we understand: show it as written
  // Pin the date to UTC and format it in UTC, so the viewer's zone can't shift it.
  const d = new Date(Date.UTC(+parts[1], parts[2] - 1, +parts[3]));
  return d.toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
}

// Today's date on the club's calendar, as "YYYY-MM-DD" like meetings.json.
function clubToday() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: CLUB_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit'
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
  // A meeting stays "next" through the whole of its date in the club's time
  // zone. Both sides are "YYYY-MM-DD", so comparing as text is comparing dates.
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
