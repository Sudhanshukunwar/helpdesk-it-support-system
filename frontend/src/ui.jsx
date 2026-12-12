import { useEffect, useState } from 'react';

export function useClock() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export const pendingReply = t => Boolean(t.responseDueAt && !t.firstResponseAt && !t.resolvedAt);
export const overdue = (t, now) => !t.resolvedAt && (toDate(t.dueAt)?.getTime() < now ||
  (pendingReply(t) && toDate(t.responseDueAt) < now));

export function responseLabel(t, now) {
  if (!t.responseDueAt) return '';
  const deadline = toDate(t.responseDueAt);
  const end = toDate(t.firstResponseAt || t.resolvedAt);
  const missed = t.responseBreached || (end || now) > deadline;
  if (t.firstResponseAt) return missed ? 'Late reply' : 'Replied on time';
  if (end) return missed ? 'Reply missed' : 'Closed before reply';
  return missed ? 'Reply overdue' : 'Reply in ' + span(deadline - now);
}

export function ReplyTime({ ticket, now }) {
  const summary = responseLabel(ticket, now);
  if (!summary) return null;
  const late = ticket.responseBreached || (toDate(ticket.firstResponseAt || ticket.resolvedAt) || now) > toDate(ticket.responseDueAt);
  return <div className={late ? 'sla-text breach' : 'sla-text'} title={fmt(ticket.responseDueAt)}>{summary}</div>;
}

export const durationLabel = hours => hours < 1 ? Math.round(hours * 60) + ' min' : Number(hours.toFixed(1)) + ' h';

// Small shared UI helpers.
export const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
export const CATEGORIES = ['Hardware', 'Software', 'Network', 'Account access', 'Other'];

export const label = (s) => (s ? s.charAt(0) + s.slice(1).toLowerCase().replace('_', ' ') : '');

// Backend sends UTC LocalDateTime without a zone marker.
export const toDate = (s) => (s ? new Date(/Z|[+-]\d\d:\d\d$/.test(s) ? s : s + 'Z') : null);

export const fmt = (s) =>
  s ? toDate(s).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '—';

export function Badge({ kind, value }) {
  return <span className={`badge ${kind} ${value}`}>{label(value)}</span>;
}

function span(ms) {
  const m = Math.max(0, Math.round(ms / 60000));
  const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${mm}m`;
  return `${mm}m`;
}

/** The SLA clock: how much of the resolution window has been used. */
export function SlaBar({ ticket }) {
  const created = toDate(ticket.createdAt), due = toDate(ticket.dueAt);
  const done = ticket.status === 'RESOLVED' || ticket.status === 'CLOSED';
  if (done) {
    const took = toDate(ticket.resolvedAt) - created;
    const met = toDate(ticket.resolvedAt) <= due;
    return (
      <div className="sla">
        <div className="sla-track"><div className={`sla-fill ${met ? 'ok' : 'breach'}`} style={{ width: '100%' }} /></div>
        <span className="sla-text">{met ? 'Met' : 'Missed'} · {span(took)}</span>
      </div>
    );
  }
  const total = due - created;
  const used = Date.now() - created;
  const pct = Math.min(100, Math.max(2, (used / total) * 100));
  const over = Date.now() > due;
  const state = over ? 'breach' : pct > 75 ? 'warn' : 'ok';
  return (
    <div className="sla">
      <div className="sla-track"><div className={`sla-fill ${state}`} style={{ width: `${pct}%` }} /></div>
      <span className={`sla-text ${state}`}>{over ? `Overdue ${span(Date.now() - due)}` : `${span(due - Date.now())} left`}</span>
    </div>
  );
}

export function ErrorNote({ error }) {
  return error ? <div className="error" role="alert">{error}</div> : null;
}
