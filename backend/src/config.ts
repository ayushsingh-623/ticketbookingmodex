import 'dotenv/config';

const defaultHoldSeconds = 120;

export const config = {
  port: Number(process.env.PORT) || 4000,
  corsOrigin: process.env.CORS_ORIGIN || '*',
  bookingHoldSeconds: Number(process.env.BOOKING_HOLD_SECONDS) || defaultHoldSeconds,
};


