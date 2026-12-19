import { useEffect, useState } from 'react';
import { api } from '../api';
import { hasStarted, money, when } from '../format';
import { downloadTicket } from '../ticket';

export default function Dashboard({ session }) {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');

  const load = () => api('/bookings/me', { token: session.token }).then(setBookings).catch((e) => setError(e.message));
  useEffect(() => { if (session) load(); }, []);

  if (!session) return <p className="p-10 text-center">Please <a className="font-semibold text-electric" href="#/login">log in</a> to see your tickets.</p>;

  async function cancel(id) {
    if (!window.confirm('Cancel this booking? Your seats will be released.')) return;
    try {
      await api(`/bookings/${id}/cancel`, { token: session.token, method: 'POST' });
      load();
    } catch (problem) {
      setError(problem.message);
    }
  }

  const confirmed = (bookings || []).filter((b) => b.status === 'confirmed');
  const stats = [['Active bookings', confirmed.length],
    ['Tickets held', confirmed.reduce((sum, b) => sum + b.tickets, 0)],
    ['Total spent', money(confirmed.reduce((sum, b) => sum + b.totalPrice, 0))]];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-extrabold">My tickets</h1>
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className="card bg-lavender"><p className="text-sm text-navy/60">{label}</p><p className="text-2xl font-extrabold">{value}</p></div>
        ))}
      </div>
      {error && <p role="alert" className="mb-4 font-medium text-red-600">{error}</p>}
      {bookings?.length === 0 && <p>No bookings yet. <a className="font-semibold text-electric" href="#/events">Find an event</a></p>}
      <ul className="space-y-4">
        {bookings?.map((b) => (
          <li key={b.id} className="card flex flex-wrap items-center gap-4">
            <div className="mr-auto">
              <h2 className="text-lg font-bold">{b.eventName}</h2>
              <p className="text-sm text-navy/70">{b.eventVenue} · {when(b.eventDateTime)}</p>
              <p className="text-sm">{b.tickets} ticket(s) · {money(b.totalPrice)} · booked {when(b.bookedAt)}</p>
            </div>
            <span className={`badge ${b.status === 'confirmed' ? 'bg-electric/15 text-electric' : 'bg-navy/10'}`}>{b.status}</span>
            {b.status === 'confirmed' && (
              <>
                <button className="btn-ghost" onClick={() => downloadTicket({ ...b, venue: b.eventVenue, dateTime: b.eventDateTime })}>Download ticket</button>
                {!hasStarted(b.eventDateTime) && <button className="btn-accent" onClick={() => cancel(b.id)}>Cancel</button>}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
