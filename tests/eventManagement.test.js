const request = require('supertest');
const app = require('../src/app');
const { buildEvent } = require('./helpers/buildEvent');
const { tokenFor } = require('./helpers/tokenFor');

const as = (role, userId) => ({ Authorization: `Bearer ${tokenFor(role, userId)}` });

async function createEvent(overrides) {
  const response = await request(app)
    .post('/api/events').set(as('admin')).send(buildEvent(overrides));
  return response.body;
}

describe('event validation', () => {
  it.each([
    ['a missing name', { name: undefined }],
    ['a blank venue', { venue: '  ' }],
    ['a negative price', { ticketPrice: -5 }],
    ['fractional seats', { seatsAvailable: 2.5 }],
    ['an invalid date', { dateTime: 'someday' }],
  ])('rejects %s', async (_label, overrides) => {
    const response = await request(app)
      .post('/api/events').set(as('admin'))
      .send(buildEvent({ eventCode: 'VAL-001', ...overrides }));

    expect(response.status).toBe(400);
    expect(response.body.error).toEqual(expect.any(String));
  });

  it('ignores fields it does not know, such as a client-chosen id', async () => {
    const response = await request(app)
      .post('/api/events').set(as('admin'))
      .send(buildEvent({ eventCode: 'VAL-002', id: 'hacked', role: 'admin' }));

    expect(response.status).toBe(201);
    expect(response.body.id).not.toBe('hacked');
    expect(response.body).not.toHaveProperty('role');
  });
});

describe('GET /api/events/:id', () => {
  it('returns one event', async () => {
    const event = await createEvent({ eventCode: 'ONE-001' });

    const response = await request(app).get(`/api/events/${event.id}`).set(as('user'));

    expect(response.status).toBe(200);
    expect(response.body).toEqual(event);
  });

  it('returns 404 for an unknown event', async () => {
    const response = await request(app).get('/api/events/missing').set(as('user'));

    expect(response.status).toBe(404);
  });
});

describe('GET /api/events/search', () => {
  beforeAll(async () => {
    await createEvent({ eventCode: 'S-1', name: 'Jazz Evening', venue: 'Blue Hall',
      category: 'concert', ticketPrice: 300, dateTime: '2098-01-10T18:00:00.000Z' });
    await createEvent({ eventCode: 'S-2', name: 'Cup Final', venue: 'National Stadium',
      category: 'sports', ticketPrice: 800, dateTime: '2098-03-10T18:00:00.000Z' });
    await createEvent({ eventCode: 'S-3', name: 'Hamlet', venue: 'Blue Hall',
      category: 'theatre', ticketPrice: 1500, dateTime: '2098-05-10T18:00:00.000Z' });
    await createEvent({ eventCode: 'S-4', name: 'Old Gala', venue: 'Blue Hall',
      category: 'concert', ticketPrice: 300, dateTime: '2000-01-01T18:00:00.000Z' });
  });

  const search = async (query) => {
    const response = await request(app).get('/api/events/search').query(query).set(as('user'));
    return { status: response.status, codes: response.body.map?.((e) => e.eventCode) };
  };

  it.each([
    ['name', { name: 'jazz' }, ['S-1']],
    ['venue', { venue: 'blue' }, ['S-1', 'S-3']],
    ['category', { category: 'sports' }, ['S-2']],
    ['price range', { minPrice: 600, maxPrice: 1000 }, ['S-2']],
    ['date range', { from: '2098-02-01', to: '2098-05-10' }, ['S-2', 'S-3']],
    ['free text across fields', { q: 'final' }, ['S-2']],
    ['several filters together', { venue: 'blue', maxPrice: 400 }, ['S-1']],
  ])('filters by %s', async (_label, query, expected) => {
    const result = await search(query);

    expect(result.status).toBe(200);
    expect(result.codes).toEqual(expected);
  });

  it('never returns past events', async () => {
    const result = await search({ name: 'gala' });

    expect(result.codes).toEqual([]);
  });

  it.each([{ minPrice: 'cheap' }, { from: 'tomorrow' }])('rejects %o', async (query) => {
    expect((await search(query)).status).toBe(400);
  });
});

describe('PUT /api/events/:id', () => {
  const put = (id, body, role = 'admin') =>
    request(app).put(`/api/events/${id}`).set(as(role)).send(body);

  it('updates the details of an event', async () => {
    const event = await createEvent({ eventCode: 'UP-001' });

    const response = await put(event.id, { name: 'Rock Night Reloaded', ticketPrice: 650 });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ...event, name: 'Rock Night Reloaded', ticketPrice: 650 });
  });

  it('rejects an event code that another event uses', async () => {
    const first = await createEvent({ eventCode: 'UP-002' });
    await createEvent({ eventCode: 'UP-003' });

    const response = await put(first.id, { eventCode: 'UP-003' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ error: 'Event code UP-003 already exists' });
  });

  it('rejects invalid values and empty updates', async () => {
    const event = await createEvent({ eventCode: 'UP-004' });

    expect((await put(event.id, { ticketPrice: -1 })).status).toBe(400);
    expect((await put(event.id, {})).status).toBe(400);
  });

  it('is for admins only and needs an existing event', async () => {
    const event = await createEvent({ eventCode: 'UP-005' });

    expect((await put(event.id, { name: 'x' }, 'user')).status).toBe(403);
    expect((await put('missing', { name: 'x' })).status).toBe(404);
  });
});

describe('DELETE /api/events/:id', () => {
  const remove = (id, role = 'admin') =>
    request(app).delete(`/api/events/${id}`).set(as(role));

  it('deletes an event nobody has booked', async () => {
    const event = await createEvent({ eventCode: 'DEL-001' });

    expect((await remove(event.id)).status).toBe(204);
    expect((await request(app).get(`/api/events/${event.id}`).set(as('user'))).status).toBe(404);
  });

  it('refuses to delete an event with confirmed bookings', async () => {
    const event = await createEvent({ eventCode: 'DEL-002' });
    await request(app).post(`/api/events/${event.id}/book`).set(as('user')).send({ tickets: 1 });

    const response = await remove(event.id);

    expect(response.status).toBe(409);
  });

  it('is for admins only and needs an existing event', async () => {
    const event = await createEvent({ eventCode: 'DEL-003' });

    expect((await remove(event.id, 'user')).status).toBe(403);
    expect((await remove('missing')).status).toBe(404);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  const addSeats = (id, seats, role = 'admin') =>
    request(app).post(`/api/events/${id}/add-seats`).set(as(role)).send({ seats });

  it('adds seats to an event', async () => {
    const event = await createEvent({ eventCode: 'SEAT-001' });

    const response = await addSeats(event.id, 50);

    expect(response.status).toBe(200);
    expect(response.body.seatsAvailable).toBe(150);
  });

  it.each([0, -3, 1.5, '5'])('rejects %p seats', async (seats) => {
    const event = await createEvent({ eventCode: `SEAT-BAD-${seats}` });

    expect((await addSeats(event.id, seats)).status).toBe(400);
  });

  it('is for admins only and needs an existing event', async () => {
    const event = await createEvent({ eventCode: 'SEAT-002' });

    expect((await addSeats(event.id, 5, 'user')).status).toBe(403);
    expect((await addSeats('missing', 5)).status).toBe(404);
  });
});
