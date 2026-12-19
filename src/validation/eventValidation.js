const { BadRequestError } = require('../errors/BadRequestError');

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isDate = (value) => isText(value) && !Number.isNaN(Date.parse(value));

// One rule per event field: how to check it and what to say when it fails.
const RULES = {
  eventCode: [isText, 'eventCode must be text'],
  name: [isText, 'name must be text'],
  venue: [isText, 'venue must be text'],
  category: [isText, 'category must be text'],
  dateTime: [isDate, 'dateTime must be a valid date and time'],
  ticketPrice: [(v) => typeof v === 'number' && v >= 0, 'ticketPrice must be a number, 0 or more'],
  seatsAvailable: [(v) => Number.isInteger(v) && v >= 0, 'seatsAvailable must be a whole number, 0 or more'],
};

const ALL_FIELDS = Object.keys(RULES);
const UPDATABLE_FIELDS = ALL_FIELDS.filter((field) => field !== 'seatsAvailable');

// Returns only the listed fields, after checking each one. Unknown fields are dropped.
function pickValidFields(body = {}, fields) {
  const problems = fields
    .filter((field) => !RULES[field][0](body[field]))
    .map((field) => RULES[field][1]);
  if (problems.length) throw new BadRequestError(problems.join('; '));

  return Object.fromEntries(fields.map((field) => [field, body[field]]));
}

function pickEventChanges(body = {}) {
  const provided = UPDATABLE_FIELDS.filter((field) => body[field] !== undefined);
  if (!provided.length) throw new BadRequestError('Send at least one field to change');
  return pickValidFields(body, provided);
}

const assertWholeNumber = (value, label) => {
  if (!Number.isInteger(value) || value < 1) {
    throw new BadRequestError(`${label} must be a whole number of at least 1`);
  }
};

module.exports = { ALL_FIELDS, pickValidFields, pickEventChanges, assertWholeNumber };
