const request = require('supertest');
const app = require('../src/app');
const { buildEvent } = require('./helpers/buildEvent');
const { tokenFor } = require('./helpers/tokenFor');

describe('browsing without an account', () => {
  let event;
  beforeAll(async () => {
    const response = await request(app)
      .post('/api/events')
      .set({ Authorization: `Bearer ${tokenFor('admin')}` })
      .send(buildEvent({ eventCode: 'PUB-001' }));
    event = response.body;
  });

  it('lets visitors list, search and open events', async () => {
    const list = await request(app).get('/api/events');
    const search = await request(app).get('/api/events/search').query({ name: 'rock' });
    const one = await request(app).get(`/api/events/${event.id}`);

    expect(list.status).toBe(200);
    expect(search.body.map((e) => e.id)).toEqual([event.id]);
    expect(one.body).toEqual(event);
  });

  it('still requires a login to book or manage events', async () => {
    expect((await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 })).status).toBe(401);
    expect((await request(app).put(`/api/events/${event.id}`).send({ name: 'x' })).status).toBe(401);
    expect((await request(app).delete(`/api/events/${event.id}`)).status).toBe(401);
    expect((await request(app).post(`/api/events/${event.id}/add-seats`).send({ seats: 1 })).status).toBe(401);
  });
});
