const request = require('supertest');
const app = require('../src/app');
const db = require('../src/db');

const credentials = { email: 'meena@example.com', password: 'Secret123!' };
const login = (body) => request(app).post('/api/auth/login').send(body);

describe('POST /api/auth/login', () => {
  beforeAll(() => request(app).post('/api/auth/register').send(credentials));

  it('never stores the plain password', () => {
    const user = db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(credentials.email);

    expect(user.password_hash).toEqual(expect.any(String));
    expect(user.password_hash).not.toBe(credentials.password);
  });

  it('returns a token for valid credentials', async () => {
    const response = await login(credentials);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ token: expect.any(String) });
  });

  it('rejects a wrong password', async () => {
    const response = await login({ ...credentials, password: 'wrong' });

    expect(response.status).toBe(401);
  });
});
