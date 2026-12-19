const buildEvent = (overrides = {}) => ({
  eventCode: 'ROCK-001',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  dateTime: '2099-06-15T18:00:00.000Z',
  ticketPrice: 500,
  seatsAvailable: 100,
  ...overrides,
});

module.exports = { buildEvent };
