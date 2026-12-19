import { hasStarted, money, when } from './format';

const BANNER = {
  concert: 'from-electric to-lavender-deep',
  conference: 'from-navy to-electric',
  sports: 'from-ember to-electric',
  theatre: 'from-lavender-deep to-navy',
};

export default function EventCard({ event }) {
  const soldOut = event.seatsAvailable < 1;
  return (
    <a href={`#/events/${event.id}`} className="card block overflow-hidden !p-0 transition hover:-translate-y-1 hover:shadow-lg">
      <div className={`flex h-28 items-end bg-gradient-to-br p-4 ${BANNER[event.category] || BANNER.concert}`}>
        <span className="badge bg-white/90 capitalize">{event.category}</span>
      </div>
      <div className="space-y-1 p-4">
        <h3 className="text-lg font-bold">{event.name}</h3>
        <p className="text-sm text-navy/70">{event.venue}</p>
        <p className="text-sm text-navy/70">{when(event.dateTime)}</p>
        <div className="flex items-center justify-between pt-2">
          <span className="font-bold text-electric">{money(event.ticketPrice)}</span>
          {soldOut || hasStarted(event.dateTime)
            ? <span className="badge bg-navy/10">{soldOut ? 'Sold out' : 'Started'}</span>
            : <span className="badge bg-ember/20 text-navy">{event.seatsAvailable} seats left</span>}
        </div>
      </div>
    </a>
  );
}
