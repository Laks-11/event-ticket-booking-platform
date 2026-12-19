# Test report

Generated on 18 December 2026 with Node.js 22.

## Summary

| Suite | Result |
|---|---|
| API tests (Jest + Supertest) | **65 of 65 passed** across 10 test suites |
| Code coverage of `src/` | **97.95%** statements, **89.65%** branches, **100%** functions, **98.96%** lines |
| Browser test (Chromium, real server, real database) | **22 of 22 checks passed** |

Run the API tests yourself with `npm test` (add `-- --coverage` for the table below).

### What the coverage numbers leave out

- `src/db.js` is only partly covered: tests use an in-memory database, so the branch that creates the database file in `DATA_DIR` is not run by Jest. It was checked by hand (the server was started with `DATA_DIR` set and `events.db` was created in that folder; restarting it to confirm data persists has not been tested) but is not an automated test.
- The React code has no unit tests. It is covered end to end by the browser test (`e2e/browser_test.py`).

## Browser test: 22 checks

The script starts from a seeded database and drives the site as a visitor, an admin and a customer.
It also fails if the browser reports any JavaScript error. Passing checks:

- Landing page shows real events from the API
- Search narrows the list; category and price filters work; an empty search shows a clear message
- A visitor is asked to log in before booking; the login form blocks an empty submit
- The mobile layout has no sideways scrolling
- Admin can add an event; a duplicate event code shows a clear error; admin can edit an event
- A customer does not see the Admin link
- Booking more seats than are left is refused; the ticket downloads as a PNG
- The event shows "Sold out" after the last seats are booked, and its Book button is disabled
- The booking appears in My tickets; the customer can cancel it; cancelling returns the seats
- Login survives a page refresh; logging out shows the Log in button
- No JavaScript errors in the browser

## Jest output

```
PASS tests/accounts.test.js
  registration rules
    ✓ rejects an invalid email (24 ms)
    ✓ rejects a short password (4 ms)
    ✓ rejects a missing password (3 ms)
    ✓ treats email addresses as case-insensitive (243 ms)
    ✓ rejects a login without credentials (3 ms)
  the configured admin account
    ✓ is created as an admin when its email matches ADMIN_EMAIL (146 ms)
    ✓ is not given to anyone else (148 ms)

PASS tests/auth.test.js
  POST /api/auth/register
    ✓ registers a user without exposing the password (84 ms)
  POST /api/auth/register with an email already in use
    ✓ rejects the second registration with a clear error (137 ms)

PASS tests/eventManagement.test.js
  event validation
    ✓ rejects a missing name (38 ms)
    ✓ rejects a blank venue (32 ms)
    ✓ rejects a negative price (15 ms)
    ✓ rejects fractional seats (3 ms)
    ✓ rejects an invalid date (5 ms)
    ✓ ignores fields it does not know, such as a client-chosen id (5 ms)
  GET /api/events/:id
    ✓ returns one event (5 ms)
    ✓ returns 404 for an unknown event (2 ms)
  GET /api/events/search
    ✓ filters by name (3 ms)
    ✓ filters by venue (4 ms)
    ✓ filters by category (2 ms)
    ✓ filters by price range (7 ms)
    ✓ filters by date range (2 ms)
    ✓ filters by free text across fields (2 ms)
    ✓ filters by several filters together (3 ms)
    ✓ never returns past events (1 ms)
    ✓ rejects { minPrice: 'cheap' } (1 ms)
    ✓ rejects { from: 'tomorrow' } (2 ms)
  PUT /api/events/:id
    ✓ updates the details of an event (4 ms)
    ✓ rejects an event code that another event uses (10 ms)
    ✓ rejects invalid values and empty updates (5 ms)
    ✓ is for admins only and needs an existing event (6 ms)
  DELETE /api/events/:id
    ✓ deletes an event nobody has booked (7 ms)
    ✓ refuses to delete an event with confirmed bookings (9 ms)
    ✓ is for admins only and needs an existing event (8 ms)
  POST /api/events/:id/add-seats
    ✓ adds seats to an event (5 ms)
    ✓ rejects 0 seats (5 ms)
    ✓ rejects -3 seats (5 ms)
    ✓ rejects 1.5 seats (5 ms)
    ✓ rejects "5" seats (7 ms)
    ✓ is for admins only and needs an existing event (13 ms)

PASS tests/login.test.js
  POST /api/auth/login
    ✓ never stores the plain password (1 ms)
    ✓ returns a token for valid credentials (74 ms)
    ✓ rejects a wrong password (68 ms)

PASS tests/booking.test.js
  POST /api/events/:id/book
    ✓ records the booking and reduces the seats (15 ms)
    ✓ rejects 0 tickets (18 ms)
    ✓ rejects -1 tickets (7 ms)
    ✓ rejects 1.5 tickets (9 ms)
    ✓ rejects "2" tickets (9 ms)
    ✓ rejects 101 tickets (9 ms)
    ✓ rejects a past event (8 ms)
    ✓ returns 404 for an unknown event (6 ms)

PASS tests/publicBrowsing.test.js
  browsing without an account
    ✓ lets visitors list, search and open events (10 ms)
    ✓ still requires a login to book or manage events (19 ms)

PASS tests/cancel.test.js
  bookings
    ✓ lists only the logged-in user's bookings (20 ms)
    ✓ cancels a booking and returns the seats (15 ms)
    ✓ cannot cancel the same booking twice (14 ms)
    ✓ cannot cancel another user's booking (19 ms)
    ✓ cannot cancel after the event has started (10 ms)

PASS tests/cors.test.js
  CORS
    ✓ allows the origins listed in CORS_ORIGIN (41 ms)
    ✓ does not allow any other origin (6 ms)

PASS tests/listEvents.test.js
  GET /api/events
    ✓ lists only upcoming events (12 ms)

PASS tests/events.test.js
  POST /api/events
    ✓ creates an event and returns it with a unique id (22 ms)
    ✓ rejects a duplicate event code (10 ms)
    ✓ rejects a request without a token (3 ms)
    ✓ rejects a user who is not an admin (3 ms)

-----------------------|---------|----------|---------|---------|-------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-----------------------|---------|----------|---------|---------|-------------------
All files              |   97.95 |    89.65 |     100 |   98.96 |                   
 src                   |   90.62 |       60 |     100 |   89.65 |                   
  app.js               |     100 |      100 |     100 |     100 |                   
  config.js            |     100 |       75 |     100 |     100 | 4                 
  db.js                |      75 |       25 |     100 |   72.72 | 9-11              
 src/controllers       |     100 |      100 |     100 |     100 |                   
  authController.js    |     100 |      100 |     100 |     100 |                   
  bookingController.js |     100 |      100 |     100 |     100 |                   
  eventController.js   |     100 |      100 |     100 |     100 |                   
 src/errors            |     100 |      100 |     100 |     100 |                   
  BadRequestError.js   |     100 |      100 |     100 |     100 |                   
  ConflictError.js     |     100 |      100 |     100 |     100 |                   
  ForbiddenError.js    |     100 |      100 |     100 |     100 |                   
  NotFoundError.js     |     100 |      100 |     100 |     100 |                   
  UnauthorizedError.js |     100 |      100 |     100 |     100 |                   
 src/middleware        |   94.11 |       75 |     100 |     100 |                   
  auth.js              |     100 |      100 |     100 |     100 |                   
  errorHandler.js      |      75 |       50 |     100 |     100 | 3                 
 src/repositories      |   98.78 |    94.73 |     100 |     100 |                   
  bookingRepository.js |     100 |      100 |     100 |     100 |                   
  eventRepository.js   |     100 |      100 |     100 |     100 |                   
  runUniqueInsert.js   |   85.71 |       50 |     100 |     100 | 8                 
  userRepository.js    |     100 |      100 |     100 |     100 |                   
 src/routes            |     100 |      100 |     100 |     100 |                   
  authRoutes.js        |     100 |      100 |     100 |     100 |                   
  bookingRoutes.js     |     100 |      100 |     100 |     100 |                   
  eventRoutes.js       |     100 |      100 |     100 |     100 |                   
 src/services          |   98.91 |    93.33 |     100 |     100 |                   
  authService.js       |     100 |     91.3 |     100 |     100 | 18,31             
  bookingService.js    |   96.96 |    94.44 |     100 |     100 | 38                
  eventService.js      |     100 |      100 |     100 |     100 |                   
 src/validation        |   97.87 |    91.66 |     100 |     100 |                   
  eventValidation.js   |     100 |    88.88 |     100 |     100 | 21,30             
  searchFilters.js     |      95 |    94.44 |     100 |     100 | 16                
 tests/helpers         |     100 |      100 |     100 |     100 |                   
  buildEvent.js        |     100 |      100 |     100 |     100 |                   
  tokenFor.js          |     100 |      100 |     100 |     100 |                   
-----------------------|---------|----------|---------|---------|-------------------
Test Suites: 10 passed, 10 total
Tests:       65 passed, 65 total
Snapshots:   0 total
Time:        3.593 s, estimated 4 s
Ran all test suites.
```
