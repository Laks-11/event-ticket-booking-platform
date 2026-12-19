// The fallback secret exists only for tests; real runs must set JWT_SECRET.
const jwtSecret =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV === 'test' ? 'test-secret' : undefined);

module.exports = { jwtSecret };
