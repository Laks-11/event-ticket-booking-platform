class UnauthorizedError extends Error {
  status = 401;
}

module.exports = { UnauthorizedError };
