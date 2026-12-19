class ConflictError extends Error {
  status = 409;
}

module.exports = { ConflictError };
