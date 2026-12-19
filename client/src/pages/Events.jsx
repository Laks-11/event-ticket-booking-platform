import { useEffect, useState } from 'react';
import { api } from '../api';
import { CATEGORIES } from '../format';
import EventCard from '../EventCard.jsx';

const FIELDS = ['q', 'category', 'minPrice', 'maxPrice', 'from', 'to'];

export default function Events({ params }) {
  const [filters, setFilters] = useState(() => Object.fromEntries(FIELDS.map((f) => [f, params.get(f) || ''])));
  const [events, setEvents] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    api(`/events/search?${query}`).then((found) => { setEvents(found); setError(''); }).catch((e) => setError(e.message));
  }, [filters]);

  const set = (name) => (event) => setFilters({ ...filters, [name]: event.target.value });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-extrabold">Find an event</h1>
      <div className="card mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <input className="field lg:col-span-2" placeholder="Name, venue or category" aria-label="Search" value={filters.q} onChange={set('q')} />
        <select className="field" aria-label="Category" value={filters.category} onChange={set('category')}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
        </select>
        <input className="field" type="number" min="0" placeholder="Min ₹" aria-label="Minimum price" value={filters.minPrice} onChange={set('minPrice')} />
        <input className="field" type="number" min="0" placeholder="Max ₹" aria-label="Maximum price" value={filters.maxPrice} onChange={set('maxPrice')} />
        <button className="btn-ghost" onClick={() => setFilters(Object.fromEntries(FIELDS.map((f) => [f, ''])))}>Clear</button>
        <label className="text-sm">From<input className="field mt-1" type="date" value={filters.from} onChange={set('from')} /></label>
        <label className="text-sm">To<input className="field mt-1" type="date" value={filters.to} onChange={set('to')} /></label>
      </div>
      {error && <p role="alert" className="mb-4 font-medium text-red-600">{error}</p>}
      {events === null && !error && <p>Loading events…</p>}
      {events?.length === 0 && <p className="text-navy/70">No events match your search.</p>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {events?.map((event) => <EventCard key={event.id} event={event} />)}
      </div>
    </div>
  );
}
