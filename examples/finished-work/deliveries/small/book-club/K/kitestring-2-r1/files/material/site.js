// renders meetings list + next meeting box
// loaded from index.html and meetings.html

async function loadMeetings() {
  const res = await fetch('/meetings.json');
  const data = await res.json();
  return data.meetings.sort((a, b) => a.date.localeCompare(b.date));
}

// meetings.json dates are calendar dates ("2026-12-09"), not instants.
// new Date("2026-12-09") is midnight UTC, so formatting it in the viewer's
// zone can print the previous day (e.g. Tuesday in US Eastern). Format in UTC
// so the date is shown as written, everywhere.
function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
}

// Today's calendar date in the viewer's local zone, as "YYYY-MM-DD".
// Compared as strings with meeting dates, which sort correctly.
function todayIso() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function renderList(meetings, el) {
  el.innerHTML = meetings.map(m =>
    `<li><strong>${formatDate(m.date)}</strong> — ${m.book} (${m.host})</li>`
  ).join('');
}

// A meeting counts as "next" until the end of its own calendar day, so on the
// day of a meeting it still shows as next, and the box moves on the day after.
function renderNext(meetings, el) {
  const today = todayIso();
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
