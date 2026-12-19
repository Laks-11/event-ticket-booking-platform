import { useEffect, useState } from 'react';
import { api } from '../api';
import { hasStarted, money, when } from '../format';
import { downloadTicket } from '../ticket';

export default function EventDetails({ id, session }) {
  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null);

  const load = () => api(`/events/${id}`).then(setEvent).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [id]);

  async function book() {
    try {
      const made = await api(`/events/${id}/book`, { token: session.token, body: { tickets } });
      setBooking(made);
      setError('');
      load();
    } catch (problem) {
      setError(problem.message);
    }
  }

  if (!event) return <p className="p-10 text-center" role={error ? 'alert' : undefined}>{error || 'Loading…'}</p>;

  const closed = event.seatsAvailable < 1 || hasStarted(event.dateTime);
  const limit = Math.min(10, event.seatsAvailable);

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <a href="#/events" className="font-semibold text-electric">← All events</a>
        <span className="badge mt-4 block w-fit bg-lavender capitalize">{event.category}</span>
        <h1 className="mt-2 text-4xl font-extrabold">{event.name}</h1>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {[['Venue', event.venue], ['Date and time', when(event.dateTime)],
            ['Price per ticket', money(event.ticketPrice)], ['Event code', event.eventCode]].map(([label, value]) => (
            <div key={label} className="card"><dt className="text-sm text-navy/60">{label}</dt><dd className="font-bold">{value}</dd></div>
          ))}
        </dl>
      </div>

      <aside className="card h-fit space-y-4 lg:sticky lg:top-6">
        {booking ? (
          <>
            <h2 className="text-xl font-extrabold text-electric">Booking confirmed 🎉</h2>
            <p>{booking.tickets} ticket(s) · {money(booking.totalPrice)}</p>
            <button className="btn-accent w-full" onClick={() => downloadTicket({ ...booking, eventName: event.name, venue: event.venue, dateTime: event.dateTime })}>
              Download ticket
            </button>
            <a href="#/dashboard" className="btn-ghost w-full">View my tickets</a>
          </>
        ) : (
          <>
            <p className="text-sm text-navy/60">{closed ? (event.seatsAvailable < 1 ? 'Sold out' : 'This event has started') : `${event.seatsAvailable} seats left`}</p>
            <label className="block font-semibold">Tickets
              <input className="field mt-1" type="number" min="1" max={limit || 1} value={tickets}
                disabled={closed} onChange={(e) => setTickets(Number(e.target.value))} />
            </label>
            <p className="text-2xl font-extrabold">{money(event.ticketPrice * (tickets || 0))}</p>
            {error && <p role="alert" className="font-medium text-red-600">{error}</p>}
            {session
              ? <button className="btn-primary w-full" disabled={closed} onClick={book}>Book now</button>
              : <a href="#/login" className="btn-primary w-full">Log in to book</a>}
          </>
        )}
      </aside>
    </div>
  );
}
