const request = require('supertest');
const app = require('../src/app');
const { buildEvent } = require('./helpers/buildEvent');
const { tokenFor } = require('./helpers/tokenFor');

const postEvent = (event, role = 'admin') =>
  request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${tokenFor(role)}`)
    .send(event);

describe('POST /api/events', () => {
  it('creates an event and returns it with a unique id', async () => {
    const event = buildEvent();

    const response = await postEvent(event);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: expect.any(String), ...event });
  });

  it('rejects a duplicate event code', async () => {
    const event = buildEvent({ eventCode: 'DUP-001' });
    await postEvent(event);

    const response = await postEvent(event);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: 'Event code DUP-001 already exists',
    });
  });

  it('rejects a request without a token', async () => {
    const response = await request(app).post('/api/events').send(buildEvent());

    expect(response.status).toBe(401);
  });

  it('rejects a user who is not an admin', async () => {
    const response = await postEvent(buildEvent({ eventCode: 'NEW-001' }), 'user');

    expect(response.status).toBe(403);
  });
});
