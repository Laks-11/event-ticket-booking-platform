const eventService = require('../services/eventService');

const createEvent = (req, res) => res.status(201).json(eventService.createEvent(req.body));
const listEvents = (req, res) => res.json(eventService.listUpcomingEvents());
const searchEvents = (req, res) => res.json(eventService.searchEvents(req.query));
const getEvent = (req, res) => res.json(eventService.getEvent(req.params.id));
const updateEvent = (req, res) => res.json(eventService.updateEvent(req.params.id, req.body));
const addSeats = (req, res) => res.json(eventService.addSeats(req.params.id, req.body?.seats));

function deleteEvent(req, res) {
  eventService.deleteEvent(req.params.id);
  res.status(204).end();
}

module.exports = {
  createEvent, listEvents, searchEvents, getEvent, updateEvent, deleteEvent, addSeats,
};
