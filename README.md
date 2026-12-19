# Encore: Event Ticket Booking Platform

A full-stack ticketing website. Visitors browse and search events, customers book and cancel tickets and download them, and admins manage events and seats.

Built with **React, Tailwind CSS, Node.js, Express and SQLite**. The API was developed test-first with Jest and Supertest (65 tests, 98% statement coverage), and the finished site is checked end to end in a real browser (22 checks).

![Landing page](docs/screenshots/01-landing.png)

## Features

**For everyone**
- Landing page and event discovery with free-text search and filters for category, price range and date range
- Event details page showing live seat availability

**For customers**
- Register and log in (passwords are hashed; sessions use JWT and survive a page refresh)
- Choose how many tickets to book; sold-out and already-started events cannot be booked
- "My tickets" dashboard with booking history, totals, ticket download (PNG) and cancellation until the event starts
- Cancelling returns the seats and a booking cannot be cancelled twice

**For admins**
- Add, edit and delete events, and add seats to an event
- Event codes are unique; an event that still has confirmed bookings cannot be deleted

**Correctness rules enforced by the server**
- Tickets must be a whole number of at least 1 and no more than the seats left
- Total price is the ticket price at the time of booking multiplied by the number of tickets
- Booking and cancelling update seats and the booking record in a single database transaction, so they cannot get out of step

## Screenshots

| Events and filters | Event details |
|---|---|
| ![Events](docs/screenshots/02-events.png) | ![Event details](docs/screenshots/03-event-details.png) |
| **Booking confirmed** | **My tickets** |
| ![Booking confirmed](docs/screenshots/05-booking-confirmed.png) | ![My tickets](docs/screenshots/06-dashboard.png) |
| **Admin dashboard** | **Mobile** |
| ![Admin](docs/screenshots/07-admin.png) | ![Mobile](docs/screenshots/08-mobile.png) |

A downloaded ticket:

![Sample ticket](docs/screenshots/sample-ticket.png)

## Run it locally

You need **Node.js 22.9 or newer**.

```bash
git clone https://github.com/Laks-11/event-ticket-booking-platform.git
cd event-ticket-booking-platform
npm install
cp .env.example .env        # then open .env and set JWT_SECRET and ADMIN_EMAIL
npm run seed                # optional: adds six fictional sample events
npm run dev                 # API on http://localhost:3000
```

In a second terminal, start the website:

```bash
cd client
npm install
npm run dev                 # opens on http://localhost:5173 and talks to the API on port 3000
```

**Becoming an admin:** register using the email you put in `ADMIN_EMAIL`. That account is created as an admin; everyone else is a customer.

**One-server mode** (how it runs in production): `npm run build` builds the website into `client/dist`, then `npm start` serves the site and the API together on port 3000.

### Environment variables

| Name | Purpose |
|---|---|
| `JWT_SECRET` | Required. A long random string used to sign login tokens. Never commit it. |
| `ADMIN_EMAIL` | The email that becomes an admin when it registers. |
| `PORT` | Port to listen on (default 3000). |
| `DATA_DIR` | Folder that holds the SQLite file `events.db`. Point it at persistent storage when deploying. |
| `CORS_ORIGIN` | Comma-separated sites allowed to call the API from a browser. Only needed if the website is hosted separately from the API. |
| `VITE_API_URL` | Build-time setting for the website: the API's address when hosted separately. Leave empty for one-server mode. |

## API reference

All bodies are JSON. Errors look like `{ "error": "message" }`. Protected routes need `Authorization: Bearer <token>`.

| Method and path | Who | Purpose |
|---|---|---|
| `POST /api/auth/register` | Anyone | Body `{ email, password }` (password at least 8 characters). Returns `201 { id, email }`. `400` invalid input, `409` email already registered. |
| `POST /api/auth/login` | Anyone | Same body. Returns `200 { token }` valid for one hour. `401` wrong credentials. |
| `GET /api/events` | Anyone | Upcoming events, soonest first. |
| `GET /api/events/search` | Anyone | Upcoming events matching the query: `q` (name, venue or category), `name`, `venue`, `category`, `from`, `to` (dates), `minPrice`, `maxPrice`. All optional and combinable. `400` if a number or date is invalid. |
| `GET /api/events/:id` | Anyone | One event. `404` if missing. |
| `POST /api/events` | Admin | Body `{ eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable }`. Returns `201` with the event. `400` invalid, `409` duplicate code. |
| `PUT /api/events/:id` | Admin | Change any of `eventCode, name, venue, category, dateTime, ticketPrice`. `404`, `409` duplicate code. |
| `DELETE /api/events/:id` | Admin | `204`. `409` if the event has confirmed bookings. |
| `POST /api/events/:id/add-seats` | Admin | Body `{ seats }`, a whole number of at least 1. Returns the updated event. |
| `POST /api/events/:id/book` | Logged in | Body `{ tickets }`. Returns `201` with the booking. `400` for an invalid count, too few seats left, or an event that has started. `404` if the event is missing. |
| `GET /api/bookings/me` | Logged in | Your bookings, newest first, with event name, venue and date. |
| `POST /api/bookings/:id/cancel` | Logged in | Cancels your booking and returns its seats. `403` if it is not yours, `400` if already cancelled or the event has started. |

Example:

```bash
curl -X POST http://localhost:3000/api/events/EVENT_ID/book \
  -H "Authorization: Bearer YOUR_TOKEN" -H "Content-Type: application/json" \
  -d '{"tickets": 2}'
```

```json
{
  "id": "6d44...", "userId": "9a1c...", "eventId": "EVENT_ID",
  "tickets": 2, "totalPrice": 1000,
  "bookedAt": "2026-12-18T10:30:00.000Z", "status": "confirmed"
}
```

## How it is built

```
src/
  routes/        URL paths and who may call them
  controllers/   read the request, send the response
  services/      business rules (seats, dates, permissions)
  repositories/  all SQL lives here
  validation/    input checks
  middleware/    login and admin checks, error handler
client/src/
  pages/         Landing, Events, EventDetails, Auth, Dashboard, Admin
tests/           Jest + Supertest API tests
e2e/             browser test (Playwright)
```

Each layer has one job, so a rule such as "no booking after the event starts" lives in one place and is tested through the real HTTP API.

## Tests

```bash
npm test                 # 65 API tests
npm run test:coverage    # with the coverage table
```

Results are in [TEST_REPORT.md](TEST_REPORT.md).

**Browser test** (optional; needs Python): start a fresh seeded server, then run the script.

```bash
pip install playwright && playwright install chromium
JWT_SECRET=test ADMIN_EMAIL=admin@example.com DATA_DIR=/tmp/e2e-data PORT=3300 npm run seed
JWT_SECRET=test ADMIN_EMAIL=admin@example.com DATA_DIR=/tmp/e2e-data PORT=3300 npm start &
python3 e2e/browser_test.py
```

The script registers `admin@example.com` itself, so use that address for `ADMIN_EMAIL`.

## Built with AI assistance

This project was developed with AI assistance (Claude, by Anthropic) for code, tests and documentation. The tests and the browser check were run against the real application.

## Known limitations

- **Single server.** SQLite is a file, so run one copy of the app.
- **Login token** is stored in the browser's `localStorage` and expires after an hour with no refresh. This is simple, but it is exposed if a script injection bug is ever introduced.
- **No rate limiting, email, or payments.** Booking is free and instant.
- **Tickets are images.** The downloaded ticket shows a booking reference but has no scannable code, and nothing checks tickets at a door.
- **Repeat bookings are allowed.** A user can book the same event more than once; each booking is its own record.
- **Admin list shows upcoming events only,** and lists are not paginated.
- The React code is covered by the browser test, not by unit tests.
- The sample events are fictional demo data.
