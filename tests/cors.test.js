const request = require('supertest');
const app = require('../src/app');

describe('CORS', () => {
  beforeAll(() => { process.env.CORS_ORIGIN = 'https://shop.example.com, http://localhost:5173'; });
  afterAll(() => delete process.env.CORS_ORIGIN);

  const originHeader = async (origin) =>
    (await request(app).post('/api/auth/login').set('Origin', origin).send({}))
      .headers['access-control-allow-origin'];

  it('allows the origins listed in CORS_ORIGIN', async () => {
    expect(await originHeader('https://shop.example.com')).toBe('https://shop.example.com');
    expect(await originHeader('http://localhost:5173')).toBe('http://localhost:5173');
  });

  it('does not allow any other origin', async () => {
    expect(await originHeader('https://evil.example.com')).toBeUndefined();
  });
});
