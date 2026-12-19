const request = require('supertest');
const app = require('../src/app');

describe('POST /api/auth/register', () => {
  it('registers a user without exposing the password', async () => {
    const credentials = { email: 'asha@example.com', password: 'Secret123!' };

    const response = await request(app)
      .post('/api/auth/register')
      .send(credentials);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(String),
      email: credentials.email,
    });
  });
});

describe('POST /api/auth/register with an email already in use', () => {
  it('rejects the second registration with a clear error', async () => {
    const credentials = { email: 'ravi@example.com', password: 'Secret123!' };
    await request(app).post('/api/auth/register').send(credentials);

    const response = await request(app)
      .post('/api/auth/register')
      .send(credentials);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ error: 'Email is already registered' });
  });
});
