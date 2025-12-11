# Ticket Booking System — High-Level Design

## Goals
- Prevent overbooking with strong consistency (ACID, locking).
- Support booking lifecycle (PENDING → CONFIRMED/FAILED) with expiry.
- Scale to high traffic (BookMyShow/RedBus style).

## Architecture (v1)
- **Backend**: Node.js + Express + Prisma + PostgreSQL.
- **DB**: PostgreSQL (row locks, transactions, indexes).
- **Frontend**: React + TypeScript + Vite.
- **Infra**: Containerized services behind API gateway / ingress; CDN for static assets.
- **Queue (optional)**: For async payment/webhook processing and seat release.

## Data Model (core tables)
- `Show(id, title, startTime, venue, totalRows, seatsPerRow, priceCents, createdAt, updatedAt)`
- `Seat(id, showId, label, rowNumber, seatNumber, state[AVAILABLE|HELD|BOOKED], holdExpiresAt, createdAt, updatedAt)`
- `Booking(id, showId, status[PENDING|CONFIRMED|FAILED], expiresAt, userName, userEmail, totalCents, paymentRef, createdAt, updatedAt)`
- `BookingSeat(bookingId, seatId, assignedAt)` (PK: bookingId+seatId)

## Booking Flow
1. **Create PENDING**: Begin transaction, `SELECT ... FOR UPDATE` the requested seats, ensure all `AVAILABLE`. Mark seats `HELD` with `holdExpiresAt = now + 120s`, create booking + bookingSeat rows.
2. **Confirm**: Within transaction, verify booking still `PENDING` and not expired; set seats `BOOKED`, booking `CONFIRMED`.
3. **Cancel/Fail**: If pending, release seats to `AVAILABLE`; set booking `FAILED`.
4. **Expiry Worker**: Polls every 10s; finds expired `PENDING`, releases seats, marks booking `FAILED`.

## Concurrency & Consistency
- Use **row-level locks** via `SELECT ... FOR UPDATE` on `Seat` rows to prevent races.
- Wrap booking operations in **single DB transaction** to keep seat + booking state atomic.
- Indexes: `(showId, state)` on `Seat` for availability queries; PK on ids.
- Limit seat selection size per request to keep transaction short.

## Scaling Paths
- **Vertical**: Scale DB instance (CPU/RAM/IOPS); add read replicas for read-heavy endpoints (shows/seats) with leader for writes.
- **Sharding**: By show/event id to partition Seat/Booking tables when volume grows; consistent hashing of showId.
- **Caching**: 
  - CDN/edge for static assets.
  - Redis for frequently requested show lists and availability aggregates (invalidate on booking changes).
  - Short-lived seat availability cache with optimistic background refresh.
- **Async Processing**: Message queue (Kafka/RabbitMQ/SQS) for payment webhooks, notification sending, and delayed seat release if using time-based messages.
- **WebSockets / SSE**: Push seat updates to clients; fall back to polling (current implementation supports polling).
- **Rate limiting**: At gateway level; per-IP and per-user.
- **Circuit breakers / retries**: For downstream services (payments, email).

## Failure Handling & Idempotency
- Idempotent booking creation by client-supplied key (future extension).
- Payment confirmation idempotent on `paymentRef`.
- Expiry worker tolerant to crashes; reruns safely because operations are idempotent.

## Observability
- Structured logging (correlation id per request).
- Metrics: booking attempts/success, seat hold time, expiry counts, db latency, queue lag.
- Tracing (OpenTelemetry) for API spans.

## Security
- JWT/OAuth for users/admin (stubbed for now).
- Input validation (zod).
- CORS restricted via env.
- Secrets in environment/secret manager.

## Deployment
- Docker images for backend/frontend.
- CI/CD: lint, test, migrate, deploy.
- DB migrations with Prisma migrate.

## Edge Cases / Future Work
- Partial seat availability between selection and payment → revalidate on confirm.
- Seat maps per venue layout (current grid is uniform).
- Dynamic pricing, discounts, holds per user.
- Bulk import of shows/trips/slots.
- WebSocket live updates and presence.


