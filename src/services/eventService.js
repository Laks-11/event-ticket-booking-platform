const { randomUUID } = require('node:crypto');
const eventRepository = require('../repositories/eventRepository');
const { ConflictError } = require('../errors/ConflictError');
const { NotFoundError } = require('../errors/NotFoundError');
const {
  ALL_FIELDS, pickValidFields, pickEventChanges, assertWholeNumber,
} = require('../validation/eventValidation');
const { parseSearchFilters } = require('../validation/searchFilters');

function getEvent(id) {
  const event = eventRepository.findById(id);
  if (!event) throw new NotFoundError('Event not found');
  return event;
}

function createEvent(body) {
  const event = { ...pickValidFields(body, ALL_FIELDS), id: randomUUID() };
  eventRepository.save(event);
  return event;
}

function updateEvent(id, body) {
  getEvent(id);
  eventRepository.update(id, pickEventChanges(body));
  return getEvent(id);
}

function deleteEvent(id) {
  getEvent(id);
  if (eventRepository.hasConfirmedBookings(id)) {
    throw new ConflictError('This event has confirmed bookings; cancel them first');
  }
  eventRepository.remove(id);
}

function addSeats(id, seats) {
  assertWholeNumber(seats, 'seats');
  getEvent(id);
  eventRepository.addSeats(id, seats);
  return getEvent(id);
}

const listUpcomingEvents = () => eventRepository.findUpcoming();
const searchEvents = (query) => eventRepository.search(parseSearchFilters(query));

module.exports = {
  getEvent, createEvent, updateEvent, deleteEvent, addSeats, listUpcomingEvents, searchEvents,
};
