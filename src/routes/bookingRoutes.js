const { Router } = require('express');
const { listMyBookings, cancelBooking } = require('../controllers/bookingController');
const { authenticate } = require('../middleware/auth');

const router = Router();
router.get('/me', authenticate, listMyBookings);
router.post('/:id/cancel', authenticate, cancelBooking);

module.exports = router;
