const { ConflictError } = require('../errors/ConflictError');

// Turns a SQLite UNIQUE violation into an error the API can report.
function runUniqueInsert(statement, values, message) {
  try {
    statement.run(...values);
  } catch (error) {
    if (error.code !== 'SQLITE_CONSTRAINT_UNIQUE') throw error;
    throw new ConflictError(message);
  }
}

module.exports = { runUniqueInsert };
