const request = require('supertest');
const app = require('../src/app');
const { buildEvent } = require('./helpers/buildEvent');

const register = (body) => request(app).post('/api/auth/register').send(body);
const login = (body) => request(app).post('/api/auth/login').send(body);

describe('registration rules', () => {
  it.each([
    ['an invalid email', { email: 'not-an-email', password: 'Secret123!' }],
    ['a short password', { email: 'short@example.com', password: 'abc' }],
    ['a missing password', { email: 'nopass@example.com' }],
  ])('rejects %s', async (_label, body) => {
    expect((await register(body)).status).toBe(400);
  });

  it('treats email addresses as case-insensitive', async () => {
    await register({ email: 'Case@Example.com', password: 'Secret123!' });

    const duplicate = await register({ email: 'case@example.com', password: 'Secret123!' });
    const signIn = await login({ email: 'CASE@example.com', password: 'Secret123!' });

    expect(duplicate.status).toBe(409);
    expect(signIn.status).toBe(200);
  });

  it('rejects a login without credentials', async () => {
    expect((await login({})).status).toBe(400);
  });
});

describe('the configured admin account', () => {
  afterEach(() => delete process.env.ADMIN_EMAIL);

  it('is created as an admin when its email matches ADMIN_EMAIL', async () => {
    process.env.ADMIN_EMAIL = 'boss@example.com';
    const credentials = { email: 'boss@example.com', password: 'Secret123!' };
    await register(credentials);
    const { body } = await login(credentials);

    const response = await request(app)
      .post('/api/events')
      .set({ Authorization: `Bearer ${body.token}` })
      .send(buildEvent({ eventCode: 'ADM-001' }));

    expect(response.status).toBe(201);
  });

  it('is not given to anyone else', async () => {
    process.env.ADMIN_EMAIL = 'boss@example.com';
    const credentials = { email: 'guest@example.com', password: 'Secret123!' };
    await register(credentials);
    const { body } = await login(credentials);

    const response = await request(app)
      .post('/api/events')
      .set({ Authorization: `Bearer ${body.token}` })
      .send(buildEvent({ eventCode: 'ADM-002' }));

    expect(response.status).toBe(403);
  });
});
