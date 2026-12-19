const { randomUUID } = require('node:crypto');
const bookingRepository = require('../repositories/bookingRepository');
const { BadRequestError } = require('../errors/BadRequestError');
const { NotFoundError } = require('../errors/NotFoundError');
const { ForbiddenError } = require('../errors/ForbiddenError');

function assertBookable(event, tickets) {
  if (!event) throw new NotFoundError('Event not found');
  if (event.hasStarted) throw new BadRequestError('This event has already started');
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new BadRequestError('Tickets must be a whole number of at least 1');
  }
  if (tickets > event.seatsAvailable) {
    throw new BadRequestError('Not enough seats available');
  }
}

function bookTickets({ userId, eventId, tickets }) {
  const event = bookingRepository.findEvent(eventId);
  assertBookable(event, tickets);

  const booking = {
    id: randomUUID(),
    userId,
    eventId,
    tickets,
    totalPrice: event.ticketPrice * tickets,
    bookedAt: new Date().toISOString(),
    status: 'confirmed',
  };
  bookingRepository.save(booking);
  return booking;
}

const listBookings = (userId) => bookingRepository.findByUser(userId);

function assertCancellable(booking, userId) {
  if (!booking) throw new NotFoundError('Booking not found');
  if (booking.userId !== userId) {
    throw new ForbiddenError('You can only cancel your own bookings');
  }
  if (booking.status === 'cancelled') {
    throw new BadRequestError('This booking is already cancelled');
  }
  if (bookingRepository.findEvent(booking.eventId)?.hasStarted) {
    throw new BadRequestError('This event has already started');
  }
}

function cancelBooking({ userId, bookingId }) {
  const booking = bookingRepository.findById(bookingId);
  assertCancellable(booking, userId);
  bookingRepository.cancel(booking);
  return { ...booking, status: 'cancelled' };
}

module.exports = { bookTickets, listBookings, cancelBooking };
