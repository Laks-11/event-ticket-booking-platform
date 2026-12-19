const { randomUUID } = require('node:crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');
const { BadRequestError } = require('../errors/BadRequestError');
const { UnauthorizedError } = require('../errors/UnauthorizedError');
const userRepository = require('../repositories/userRepository');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

const normaliseEmail = (email) => (typeof email === 'string' ? email.trim().toLowerCase() : '');

// The account whose email equals ADMIN_EMAIL becomes the admin when it registers.
const roleFor = (email) =>
  process.env.ADMIN_EMAIL && normaliseEmail(process.env.ADMIN_EMAIL) === email ? 'admin' : 'user';

async function register({ email, password } = {}) {
  const cleanEmail = normaliseEmail(email);
  if (!EMAIL_PATTERN.test(cleanEmail)) throw new BadRequestError('A valid email is required');
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    throw new BadRequestError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  const id = randomUUID();
  const passwordHash = await bcrypt.hash(password, 10);
  userRepository.save({ id, email: cleanEmail, passwordHash, role: roleFor(cleanEmail) });
  return { id, email: cleanEmail };
}

async function login({ email, password } = {}) {
  if (!normaliseEmail(email) || typeof password !== 'string' || !password) {
    throw new BadRequestError('Email and password are required');
  }
  const user = userRepository.findByEmail(normaliseEmail(email));
  const isValid = user && (await bcrypt.compare(password, user.password_hash));
  if (!isValid) throw new UnauthorizedError('Invalid email or password');

  return { token: jwt.sign({ sub: user.id, role: user.role }, jwtSecret, { expiresIn: '1h' }) };
}

module.exports = { register, login };
