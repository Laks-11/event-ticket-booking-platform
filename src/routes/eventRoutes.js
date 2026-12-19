const { Router } = require('express');
const events = require('../controllers/eventController');
const { bookTickets } = require('../controllers/bookingController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = Router();

// Anyone may browse.
router.get('/', events.listEvents);
router.get('/search', events.searchEvents); // must stay above '/:id'
router.get('/:id', events.getEvent);

// Everything below needs a login.
router.post('/:id/book', authenticate, bookTickets);
router.post('/', authenticate, requireAdmin, events.createEvent);
router.put('/:id', authenticate, requireAdmin, events.updateEvent);
router.delete('/:id', authenticate, requireAdmin, events.deleteEvent);
router.post('/:id/add-seats', authenticate, requireAdmin, events.addSeats);

module.exports = router;
