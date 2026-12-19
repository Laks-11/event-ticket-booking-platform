import { useEffect, useState } from 'react';
import { api } from '../api';
import { CATEGORIES } from '../format';
import { go } from '../route';
import EventCard from '../EventCard.jsx';

const STEPS = [
  ['Find', 'Search by name, venue, category, date or price.'],
  ['Book', 'Choose how many tickets and confirm in seconds.'],
  ['Go', 'Download your ticket, or cancel before the event starts.'],
];

export default function Landing() {
  const [events, setEvents] = useState([]);

  useEffect(() => { api('/events').then((all) => setEvents(all.slice(0, 3))).catch(() => {}); }, []);

  function search(submit) {
    submit.preventDefault();
    go(`/events?q=${encodeURIComponent(new FormData(submit.target).get('q'))}`);
  }

  return (
    <>
      <section className="bg-gradient-to-br from-navy via-navy to-electric text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <p className="mb-3 font-semibold text-ember">Live music · Sports · Theatre · Conferences</p>
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight sm:text-6xl">
            Your next great night out starts here.
          </h1>
          <form onSubmit={search} className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row">
            <input name="q" className="field !border-0 text-navy" placeholder="Search events, venues or categories" aria-label="Search events" />
            <button className="btn-accent">Search</button>
          </form>
          <div className="mt-6 flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <a key={category} href={`#/events?category=${category}`}
                className="rounded-full bg-white/15 px-4 py-1.5 capitalize hover:bg-white/25">{category}</a>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-extrabold">Coming up</h2>
          <a href="#/events" className="font-semibold text-electric">See all events →</a>
        </div>
        {events.length
          ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{events.map((e) => <EventCard key={e.id} event={e} />)}</div>
          : <p className="text-navy/70">No upcoming events yet. Check back soon.</p>}
      </section>

      <section className="bg-lavender py-14">
        <div className="mx-auto grid max-w-6xl gap-5 px-4 sm:grid-cols-3">
          {STEPS.map(([title, text], index) => (
            <div key={title} className="card">
              <span className="badge bg-ember text-navy">Step {index + 1}</span>
              <h3 className="mt-3 text-xl font-bold">{title}</h3>
              <p className="text-navy/70">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
