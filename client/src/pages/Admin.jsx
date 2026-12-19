import { useEffect, useState } from 'react';
import { api } from '../api';
import { CATEGORIES, money, toLocalInput, when } from '../format';

const TEXT_FIELDS = [['eventCode', 'Event code'], ['name', 'Name'], ['venue', 'Venue']];

function EventForm({ session, editing, onDone }) {
  const [error, setError] = useState('');
  const isEdit = Boolean(editing);

  async function submit(submitEvent) {
    submitEvent.preventDefault();
    const data = Object.fromEntries(new FormData(submitEvent.target));
    const body = { ...data, dateTime: new Date(data.dateTime).toISOString(), ticketPrice: Number(data.ticketPrice) };
    try {
      if (isEdit) await api(`/events/${editing.id}`, { token: session.token, method: 'PUT', body });
      else await api('/events', { token: session.token, body: { ...body, seatsAvailable: Number(data.seatsAvailable) } });
      submitEvent.target.reset();
      setError('');
      onDone();
    } catch (problem) {
      setError(problem.message);
    }
  }

  return (
    <form key={editing?.id || 'new'} onSubmit={submit} className="card space-y-3">
      <h2 className="text-xl font-extrabold">{isEdit ? `Edit ${editing.name}` : 'Add an event'}</h2>
      {TEXT_FIELDS.map(([name, label]) => (
        <label key={name} className="block text-sm font-semibold">{label}
          <input className="field mt-1" name={name} defaultValue={editing?.[name]} required />
        </label>
      ))}
      <label className="block text-sm font-semibold">Category
        <select className="field mt-1 capitalize" name="category" defaultValue={editing?.category || CATEGORIES[0]}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="block text-sm font-semibold">Date and time
        <input className="field mt-1" name="dateTime" type="datetime-local" defaultValue={editing && toLocalInput(editing.dateTime)} required />
      </label>
      <label className="block text-sm font-semibold">Ticket price (₹)
        <input className="field mt-1" name="ticketPrice" type="number" min="0" step="any" defaultValue={editing?.ticketPrice} required />
      </label>
      {!isEdit && (
        <label className="block text-sm font-semibold">Seats
          <input className="field mt-1" name="seatsAvailable" type="number" min="0" step="1" required />
        </label>
      )}
      {error && <p role="alert" className="font-medium text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button className="btn-primary flex-1">{isEdit ? 'Save changes' : 'Add event'}</button>
        {isEdit && <button type="button" className="btn-ghost" onClick={onDone}>Cancel</button>}
      </div>
    </form>
  );
}

export default function Admin({ session }) {
  const [events, setEvents] = useState([]);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');

  const load = () => api('/events').then(setEvents);
  useEffect(() => { if (session?.role === 'admin') load(); }, []);

  if (session?.role !== 'admin') return <p className="p-10 text-center">This page is for administrators.</p>;

  const run = async (action, success) => {
    try { await action(); setMessage(success); load(); } catch (problem) { setMessage(problem.message); }
  };
  const remove = (event) => window.confirm(`Delete ${event.name}?`)
    && run(() => api(`/events/${event.id}`, { token: session.token, method: 'DELETE' }), `Deleted ${event.name}`);
  const addSeats = (event, submit) => {
    submit.preventDefault();
    const seats = Number(new FormData(submit.target).get('seats'));
    run(() => api(`/events/${event.id}/add-seats`, { token: session.token, body: { seats } }), `Added ${seats} seats to ${event.name}`);
    submit.target.reset();
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-3">
      <div>
        <EventForm session={session} editing={editing} onDone={() => { setEditing(null); load(); }} />
      </div>
      <div className="space-y-4 lg:col-span-2">
        <h1 className="text-3xl font-extrabold">Manage events</h1>
        {message && <p role="status" className="rounded-xl bg-lavender p-3 font-medium">{message}</p>}
        {!events.length && <p>No upcoming events. Add the first one.</p>}
        {events.map((event) => (
          <div key={event.id} className="card space-y-3">
            <div>
              <h2 className="font-bold">{event.name} <span className="text-sm font-normal text-navy/60">({event.eventCode})</span></h2>
              <p className="text-sm text-navy/70">{event.venue} · {when(event.dateTime)} · {money(event.ticketPrice)} · {event.seatsAvailable} seats</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <form onSubmit={(e) => addSeats(event, e)} className="mr-auto flex gap-2">
                <input className="field !w-32" name="seats" type="number" min="1" step="1" placeholder="Add seats" aria-label={`Seats to add to ${event.name}`} required />
                <button className="btn-ghost">Add</button>
              </form>
              <button className="btn-ghost" onClick={() => { setEditing(event); window.scrollTo(0, 0); }}>Edit</button>
              <button className="btn-accent" onClick={() => remove(event)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
