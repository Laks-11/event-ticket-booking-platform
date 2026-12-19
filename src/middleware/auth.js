const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');
const { UnauthorizedError } = require('../errors/UnauthorizedError');
const { ForbiddenError } = require('../errors/ForbiddenError');

function authenticate(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, jwtSecret);
  } catch {
    throw new UnauthorizedError('A valid token is required');
  }
  next();
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') throw new ForbiddenError('Admin access only');
  next();
}

module.exports = { authenticate, requireAdmin };
