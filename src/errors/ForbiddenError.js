class ForbiddenError extends Error {
  status = 403;
}

module.exports = { ForbiddenError };
