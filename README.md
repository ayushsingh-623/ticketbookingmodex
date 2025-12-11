# Ticket Booking System

A full-stack ticket booking system with concurrency-safe seat reservations, automatic expiry handling, and real-time availability updates.

## Tech Stack

- **Backend**: Express + TypeScript + Prisma + SQLite
- **Frontend**: React + TypeScript + Vite
- **Database**: SQLite (dev) / PostgreSQL (production ready)

## Features

✅ Concurrency-safe booking with ACID transactions  
✅ Automatic expiry of pending bookings (2 minutes)  
✅ Real-time seat availability updates  
✅ Separate Admin and User interfaces  
✅ Seat selection with visual feedback  
✅ Booking lifecycle management (PENDING → CONFIRMED/FAILED)

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
cp ENV.sample .env
# Edit .env if needed (defaults work for SQLite)
npx prisma generate
npx prisma db push
npm run dev
```
API runs on `http://localhost:4000`

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
UI runs on `http://localhost:5173`

## API (summary)
- `GET /health`
- `POST /admin/shows` — create show (title, startTime, rows, seatsPerRow, priceCents, venue?, description?)
- `GET /admin/shows` — list shows
- `GET /shows` — list shows with availability summary
- `GET /shows/:showId/seats` — seats with state (AVAILABLE/HELD/BOOKED)
- `POST /bookings` — create PENDING booking + hold seats `{ showId, seatIds[], userName?, userEmail? }`
- `POST /bookings/:id/confirm` — confirm booking `{ paymentRef? }`
- `POST /bookings/:id/cancel` — cancel/mark failed, release seats if pending
- `GET /bookings/:id` — fetch booking

## Booking Lifecycle
- `PENDING` holds seats for 120s (configurable via `BOOKING_HOLD_SECONDS`).
- Expiry worker runs every 10s to mark expired bookings as `FAILED` and release seats.
- Confirmation moves seats to `BOOKED`; cancellation/expiry returns to `AVAILABLE`.

## Frontend Notes
- Uses React Router for admin/user routes.
- Context API caches shows, seats, active booking.
- Seat grid supports selection with availability colors.
- Uses polling to refresh seat states; can be upgraded to WebSockets.

## Design
See `docs/system-design.md` for scaling, concurrency, and infra notes.


