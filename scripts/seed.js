// Adds fictional sample events so a fresh install has something to browse.
// Safe to run twice: events whose code already exists are skipped.
const eventService = require('../src/services/eventService');
const { ConflictError } = require('../src/errors/ConflictError');

const inDays = (days, hour) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

const SAMPLES = [
  ['DERBY-01', 'City Derby: Hyderabad vs Chennai', 'National Stadium, Hyderabad', 'sports', 14, 18, 600, 500],
  ['JAZZ-01', 'Midnight Jazz Sessions', 'Blue Note Hall, Mumbai', 'concert', 21, 21, 1200, 120],
  ['HAMLET-01', 'Hamlet', 'Royal Theatre, Delhi', 'theatre', 28, 19, 700, 150],
  ['INDIE-01', 'Indie Rock Open Air', 'Riverside Grounds, Pune', 'concert', 35, 17, 850, 300],
  ['COMEDY-01', 'Comedy Night Live', 'Laugh Factory, Indore', 'theatre', 42, 20, 500, 90],
  ['CLOUD-01', 'Cloud Native Summit', 'Convention Centre, Bengaluru', 'conference', 50, 9, 2500, 200],
];

for (const [eventCode, name, venue, category, days, hour, ticketPrice, seatsAvailable] of SAMPLES) {
  try {
    eventService.createEvent({ eventCode, name, venue, category, dateTime: inDays(days, hour), ticketPrice, seatsAvailable });
    console.log(`Added ${name}`);
  } catch (error) {
    if (!(error instanceof ConflictError)) throw error;
    console.log(`Skipped ${name} (already exists)`);
  }
}
