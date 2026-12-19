const request = require('supertest');
const app = require('../src/app');
const { buildEvent } = require('./helpers/buildEvent');
const { tokenFor } = require('./helpers/tokenFor');

const as = (role) => ({ Authorization: `Bearer ${tokenFor(role)}` });

describe('GET /api/events', () => {
  it('lists only upcoming events', async () => {
    const upcoming = buildEvent({ eventCode: 'NEXT-001' });
    const past = buildEvent({
      eventCode: 'OLD-001',
      dateTime: '2000-01-01T10:00:00.000Z',
    });
    for (const event of [upcoming, past]) {
      await request(app).post('/api/events').set(as('admin')).send(event);
    }

    const response = await request(app).get('/api/events').set(as('user'));

    expect(response.status).toBe(200);
    expect(response.body).toEqual([{ id: expect.any(String), ...upcoming }]);
  });
});
