const request = require('supertest');
const app = require('../src/app');
const db = require('../src/db');
const { buildEvent } = require('./helpers/buildEvent');
const { tokenFor } = require('./helpers/tokenFor');

const as = (role, userId) => ({
  Authorization: `Bearer ${tokenFor(role, userId)}`,
});

async function bookTwoSeats(eventCode, userId) {
  const event = await request(app)
    .post('/api/events')
    .set(as('admin'))
    .send(buildEvent({ eventCode }));
  const booking = await request(app)
    .post(`/api/events/${event.body.id}/book`)
    .set(as('user', userId))
    .send({ tickets: 2 });
  return booking.body;
}

const cancel = (bookingId, userId) =>
  request(app)
    .post(`/api/bookings/${bookingId}/cancel`)
    .set(as('user', userId));

const seatsLeft = (eventId) =>
  db.prepare('SELECT seats_available FROM events WHERE id = ?').get(eventId)
    .seats_available;

describe('bookings', () => {
  it('lists only the logged-in user\'s bookings', async () => {
    const mine = await bookTwoSeats('MINE-001', 'asha');
    await bookTwoSeats('MINE-002', 'ravi');

    const response = await request(app)
      .get('/api/bookings/me')
      .set(as('user', 'asha'));

    expect(response.status).toBe(200);
    expect(response.body).toEqual([{
      ...mine,
      eventName: 'Rock Night',
      eventVenue: 'City Arena',
      eventDateTime: '2099-06-15T18:00:00.000Z',
    }]);
  });

  it('cancels a booking and returns the seats', async () => {
    const booking = await bookTwoSeats('CAN-001', 'asha');

    const response = await cancel(booking.id, 'asha');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('cancelled');
    expect(seatsLeft(booking.eventId)).toBe(100);
  });

  it('cannot cancel the same booking twice', async () => {
    const booking = await bookTwoSeats('CAN-002', 'asha');
    await cancel(booking.id, 'asha');

    const response = await cancel(booking.id, 'asha');

    expect(response.status).toBe(400);
    expect(seatsLeft(booking.eventId)).toBe(100);
  });

  it('cannot cancel another user\'s booking', async () => {
    const booking = await bookTwoSeats('CAN-003', 'asha');

    const response = await cancel(booking.id, 'ravi');

    expect(response.status).toBe(403);
    expect(seatsLeft(booking.eventId)).toBe(98);
  });

  it('cannot cancel after the event has started', async () => {
    const booking = await bookTwoSeats('CAN-004', 'asha');
    db.prepare('UPDATE events SET date_time = ? WHERE id = ?')
      .run('2000-01-01T10:00:00.000Z', booking.eventId);

    const response = await cancel(booking.id, 'asha');

    expect(response.status).toBe(400);
    expect(seatsLeft(booking.eventId)).toBe(98);
  });
});
