// renders meetings list + next meeting box
// loaded from index.html and meetings.html
//
// Meeting dates are calendar dates ("2026-12-09") in the club's calendar,
// not instants. Meetings are online at 7pm US Eastern, so "today" for the
// next-meeting box is the Eastern calendar date.

const CLUB_TZ = 'America/New_York';

async function loadMeetings() {
  const res = await fetch('/meetings.json');
  const data = await res.json();
  return data.meetings.sort((a, b) => a.date.localeCompare(b.date));
}

// "2026-12-09" -> "Wednesday, December 9". Built from the parts and formatted
// in UTC so the viewer's time zone cannot shift the calendar date.
function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
}

// Today's calendar date in US Eastern as "YYYY-MM-DD", comparable with m.date.
function clubToday(now) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: CLUB_TZ, year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(now);
  const get = type => parts.find(p => p.type === type).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function renderList(meetings, el) {
  el.innerHTML = meetings.map(m =>
    `<li><strong>${formatDate(m.date)}</strong> — ${m.book} (${m.host})</li>`
  ).join('');
}

function renderNext(meetings, el) {
  const today = clubToday(new Date());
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
