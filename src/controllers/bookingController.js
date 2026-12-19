const bookingService = require('../services/bookingService');

function bookTickets(req, res) {
  const booking = bookingService.bookTickets({
    userId: req.user.sub,
    eventId: req.params.id,
    tickets: req.body?.tickets,
  });
  res.status(201).json(booking);
}

function listMyBookings(req, res) {
  res.json(bookingService.listBookings(req.user.sub));
}

function cancelBooking(req, res) {
  const booking = bookingService.cancelBooking({
    userId: req.user.sub,
    bookingId: req.params.id,
  });
  res.json(booking);
}

module.exports = { bookTickets, listMyBookings, cancelBooking };
