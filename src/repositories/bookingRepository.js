const db = require('../db');

const BOOKING_COLUMNS = `b.id, b.user_id AS userId, b.event_id AS eventId,
  b.tickets, b.total_price AS totalPrice, b.booked_at AS bookedAt, b.status`;

const findEvent = (eventId) =>
  db
    .prepare(`SELECT ticket_price AS ticketPrice,
      seats_available AS seatsAvailable,
      julianday(date_time) <= julianday('now') AS hasStarted
      FROM events WHERE id = ?`)
    .get(eventId);

const findById = (id) =>
  db.prepare(`SELECT ${BOOKING_COLUMNS} FROM bookings b WHERE b.id = ?`).get(id);

const findByUser = (userId) =>
  db
    .prepare(`SELECT ${BOOKING_COLUMNS}, COALESCE(e.name, 'Deleted event') AS eventName,
      e.venue AS eventVenue, e.date_time AS eventDateTime
      FROM bookings b LEFT JOIN events e ON e.id = b.event_id
      WHERE b.user_id = ? ORDER BY b.booked_at DESC`)
    .all(userId);

const changeSeats = (eventId, amount) =>
  db
    .prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?')
    .run(amount, eventId);

// Each transaction's writes succeed together or not at all.
const save = db.transaction((booking) => {
  changeSeats(booking.eventId, -booking.tickets);
  db.prepare(`INSERT INTO bookings
    (id, user_id, event_id, tickets, total_price, booked_at, status)
    VALUES (@id, @userId, @eventId, @tickets, @totalPrice, @bookedAt, @status)`)
    .run(booking);
});

const cancel = db.transaction((booking) => {
  changeSeats(booking.eventId, booking.tickets);
  db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(booking.id);
});

module.exports = { findEvent, findById, findByUser, save, cancel };
