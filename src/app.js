const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const { errorHandler } = require('./middleware/errorHandler');

// Browsers may call the API from these origins (comma-separated in CORS_ORIGIN).
const allowedOrigins = () =>
  (process.env.CORS_ORIGIN || '').split(',').map((origin) => origin.trim()).filter(Boolean);

const app = express();
app.use(cors({ origin: (origin, done) => done(null, allowedOrigins().includes(origin)) }));
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);
app.use(errorHandler);

module.exports = app;
