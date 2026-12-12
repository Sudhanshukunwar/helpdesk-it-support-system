import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { api } from '../api';
import { ErrorNote, fmt } from '../ui';

export default function Notifications() {
  const nav = useNavigate();
  const { markSeen, unread } = useOutletContext();
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const load = () => api('/api/notifications').then(setList).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const open = async (n) => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      if (!n.seen) {
        await api(`/api/notifications/${n.id}/read`, { method: 'PUT' });
        markSeen(false);
        setList(items => items.map(item => item.id === n.id ? { ...item, seen: true } : item));
      }
      if (n.ticketId) nav(`/tickets/${n.ticketId}`);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  const readAll = async () => {
    setBusy(true);
    setError('');
    try {
      await api('/api/notifications/read-all', { method: 'PUT' });
      markSeen(true);
      setList(items => items.map(item => ({ ...item, seen: true })));
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  return (
    <>
      <header className="page-head">
        <h1>Notifications</h1>
        {(unread > 0 || list?.some((n) => !n.seen)) && <button disabled={busy} className="btn" onClick={readAll}>Mark all as read</button>}
      </header>
      <ErrorNote error={error} />
      {list && list.length === 0 && <div className="empty">You are all caught up.</div>}
      <ul className="notes">
        {(list || []).map((n) => (
          <li key={n.id} tabIndex={0} role="button" aria-disabled={busy}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n); } }} className={n.seen ? '' : 'unread'} onClick={() => open(n)}>
            <span>{n.message}</span>
            <span className="muted small">{fmt(n.createdAt)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
