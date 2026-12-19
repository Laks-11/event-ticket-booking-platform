// Express recognises an error handler by its four parameters.
function errorHandler(error, req, res, next) {
  if (!error.status) return next(error);
  res.status(error.status).json({ error: error.message });
}

module.exports = { errorHandler };
