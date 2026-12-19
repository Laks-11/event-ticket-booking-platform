class BadRequestError extends Error {
  status = 400;
}

module.exports = { BadRequestError };
