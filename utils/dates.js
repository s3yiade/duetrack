// utils/dates.js
// Deadlines are entered and shown in Toronto time, but the server (Render) runs in UTC.
// These helpers convert between the two so "Dec 1, 11:59 PM" means the same moment everywhere.

const TZ = process.env.APP_TIMEZONE || 'America/Toronto';

// Offset of TZ from UTC, in minutes, at a given moment (e.g. -300 for EST, -240 for EDT)
function offsetMinutes(date) {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'longOffset' })
    .formatToParts(date)
    .find(function (p) { return p.type === 'timeZoneName'; }).value; // "GMT-05:00"
  const m = name.match(/GMT([+-])(\d{2}):(\d{2})/);
  if (!m) return 0; // "GMT" exactly = UTC
  const mins = Number(m[2]) * 60 + Number(m[3]);
  return m[1] === '-' ? -mins : mins;
}

// "2026-12-01T23:59" typed in a datetime-local input (Toronto time) -> real Date
function fromLocalInput(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const asIfUTC = new Date(value + ':00Z');
  if (isNaN(asIfUTC)) return null;
  return new Date(asIfUTC.getTime() - offsetMinutes(asIfUTC) * 60000);
}

// Date -> "2026-12-01T23:59" to pre-fill the edit form
function toLocalInput(date) {
  if (!date) return '';
  const parts = {};
  new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(date).forEach(function (p) { parts[p.type] = p.value; });
  return parts.year + '-' + parts.month + '-' + parts.day + 'T' + parts.hour + ':' + parts.minute;
}

// Date -> "Tue, Dec 1, 2026, 11:59 p.m." for display
function formatDue(date) {
  return date.toLocaleString('en-CA', {
    timeZone: TZ, weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit'
  });
}

// Label + Bootstrap colour for how close a deadline is
function urgency(assignment) {
  if (assignment.status === 'Submitted') return { label: 'Submitted', css: 'success' };
  const hoursLeft = (assignment.dueDate - Date.now()) / 36e5;
  if (hoursLeft < 0) return { label: 'Overdue', css: 'danger' };
  if (hoursLeft <= 72) return { label: 'Due soon', css: 'warning' };
  return { label: 'Upcoming', css: 'secondary' };
}

module.exports = { fromLocalInput, toLocalInput, formatDue, urgency, TZ };
