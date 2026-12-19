const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

// Tests use a throwaway in-memory database. Otherwise the file lives in DATA_DIR,
// which hosting platforms keep between deployments.
function databaseFile() {
  if (process.env.NODE_ENV === 'test') return ':memory:';
  const directory = process.env.DATA_DIR || '.';
  fs.mkdirSync(directory, { recursive: true });
  return path.join(directory, 'events.db');
}

const filename = databaseFile();
const db = new Database(filename);

db.exec(`
  CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    event_code TEXT UNIQUE,
    name TEXT,
    venue TEXT,
    category TEXT,
    date_time TEXT,
    ticket_price REAL,
    seats_available INTEGER
  );
  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    event_id TEXT,
    tickets INTEGER,
    total_price REAL,
    booked_at TEXT,
    status TEXT
  );
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE,
    password_hash TEXT,
    role TEXT NOT NULL DEFAULT 'user'
  );
`);

module.exports = db;
