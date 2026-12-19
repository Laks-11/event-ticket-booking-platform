const db = require('../db');
const { runUniqueInsert } = require('./runUniqueInsert');

// Maps API field names to database columns. Only these names ever reach SQL.
const COLUMN = {
  eventCode: 'event_code', name: 'name', venue: 'venue', category: 'category',
  dateTime: 'date_time', ticketPrice: 'ticket_price', seatsAvailable: 'seats_available',
};
const SELECT = `SELECT id, ${Object.entries(COLUMN).map(([key, column]) => `${column} AS ${key}`).join(', ')} FROM events`;
const UPCOMING = "julianday(date_time) > julianday('now')";
const duplicateMessage = (eventCode) => `Event code ${eventCode} already exists`;

function save(event) {
  const fields = Object.keys(COLUMN);
  const statement = db.prepare(
    `INSERT INTO events (id, ${fields.map((f) => COLUMN[f]).join(', ')})
     VALUES (?, ${fields.map(() => '?').join(', ')})`);

  runUniqueInsert(statement, [event.id, ...fields.map((f) => event[f])], duplicateMessage(event.eventCode));
}

const findById = (id) => db.prepare(`${SELECT} WHERE id = ?`).get(id);

const findUpcoming = () =>
  db.prepare(`${SELECT} WHERE ${UPCOMING} ORDER BY julianday(date_time)`).all();

function search({ q, name, venue, category, from, to, minPrice, maxPrice }) {
  const conditions = [UPCOMING];
  const values = [];
  const add = (condition, ...params) => { conditions.push(condition); values.push(...params); };

  if (q) add('(instr(lower(name), ?) > 0 OR instr(lower(venue), ?) > 0 OR instr(lower(category), ?) > 0)', q, q, q);
  if (name) add('instr(lower(name), ?) > 0', name);
  if (venue) add('instr(lower(venue), ?) > 0', venue);
  if (category) add('lower(category) = ?', category);
  if (from) add('julianday(date_time) >= julianday(?)', from);
  if (to) add('julianday(date_time) <= julianday(?)', to);
  if (minPrice !== undefined) add('ticket_price >= ?', minPrice);
  if (maxPrice !== undefined) add('ticket_price <= ?', maxPrice);

  return db
    .prepare(`${SELECT} WHERE ${conditions.join(' AND ')} ORDER BY julianday(date_time)`)
    .all(...values);
}

function update(id, changes, eventCode = changes.eventCode) {
  const fields = Object.keys(changes);
  const statement = db.prepare(
    `UPDATE events SET ${fields.map((f) => `${COLUMN[f]} = ?`).join(', ')} WHERE id = ?`);

  runUniqueInsert(statement, [...fields.map((f) => changes[f]), id], duplicateMessage(eventCode));
}

const remove = (id) => db.prepare('DELETE FROM events WHERE id = ?').run(id);

const addSeats = (id, seats) =>
  db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(seats, id);

const hasConfirmedBookings = (id) =>
  Boolean(db.prepare("SELECT 1 FROM bookings WHERE event_id = ? AND status = 'confirmed'").get(id));

module.exports = { save, findById, findUpcoming, search, update, remove, addSeats, hasConfirmedBookings };
