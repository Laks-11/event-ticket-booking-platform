const db = require('../db');
const { runUniqueInsert } = require('./runUniqueInsert');

function save({ id, email, passwordHash, role }) {
  runUniqueInsert(
    db.prepare('INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?)'),
    [id, email, passwordHash, role],
    'Email is already registered',
  );
}

const findByEmail = (email) => db.prepare('SELECT * FROM users WHERE email = ?').get(email);

module.exports = { save, findByEmail };
