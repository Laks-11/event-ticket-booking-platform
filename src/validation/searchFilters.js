const { BadRequestError } = require('../errors/BadRequestError');

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const toNumber = (value, label) => {
  if (value === undefined) return undefined;
  const number = Number(value);
  if (value === '' || Number.isNaN(number)) throw new BadRequestError(`${label} must be a number`);
  return number;
};

// A date without a time covers its whole day: "to=2099-05-10" includes that evening.
function toInstant(value, label, endOfDay) {
  if (value === undefined) return undefined;
  if (Number.isNaN(Date.parse(value))) throw new BadRequestError(`${label} must be a valid date`);
  if (!DATE_ONLY.test(value)) return value;
  return `${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}Z`;
}

const lower = (value) => (typeof value === 'string' && value.trim() ? value.trim().toLowerCase() : undefined);

function parseSearchFilters(query) {
  return {
    q: lower(query.q),
    name: lower(query.name),
    venue: lower(query.venue),
    category: lower(query.category),
    from: toInstant(query.from, 'from', false),
    to: toInstant(query.to, 'to', true),
    minPrice: toNumber(query.minPrice, 'minPrice'),
    maxPrice: toNumber(query.maxPrice, 'maxPrice'),
  };
}

module.exports = { parseSearchFilters };
