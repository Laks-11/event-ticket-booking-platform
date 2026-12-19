const request = require('supertest');
const app = require('../src/app');
const { buildEvent } = require('./helpers/buildEvent');
const { tokenFor } = require('./helpers/tokenFor');

const as = (role) => ({ Authorization: `Bearer ${tokenFor(role)}` });

async function createEvent(overrides) {
  const response = await request(app)
    .post('/api/events')
    .set(as('admin'))
    .send(buildEvent(overrides));
  return response.body;
}

const book = (eventId, tickets) =>
  request(app)
    .post(`/api/events/${eventId}/book`)
    .set(as('user'))
    .send({ tickets });

async function seatsLeft(eventId) {
  const response = await request(app).get('/api/events').set(as('user'));
  return response.body.find((event) => event.id === eventId).seatsAvailable;
}

describe('POST /api/events/:id/book', () => {
  it('records the booking and reduces the seats', async () => {
    const event = await createEvent({ eventCode: 'BOOK-001' });

    const response = await book(event.id, 2);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(String),
      userId: 'test-user',
      eventId: event.id,
      tickets: 2,
      totalPrice: 1000,
      bookedAt: expect.any(String),
      status: 'confirmed',
    });
    expect(await seatsLeft(event.id)).toBe(98);
  });

  it.each([0, -1, 1.5, '2', 101])('rejects %p tickets', async (tickets) => {
    const event = await createEvent({ eventCode: `BAD-${tickets}` });

    const response = await book(event.id, tickets);

    expect(response.status).toBe(400);
    expect(response.body.error).toEqual(expect.any(String));
    expect(await seatsLeft(event.id)).toBe(100);
  });

  it('rejects a past event', async () => {
    const event = await createEvent({
      eventCode: 'GONE-001',
      dateTime: '2000-01-01T10:00:00.000Z',
    });

    const response = await book(event.id, 1);

    expect(response.status).toBe(400);
  });

  it('returns 404 for an unknown event', async () => {
    const response = await book('missing', 1);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'Event not found' });
  });
});
