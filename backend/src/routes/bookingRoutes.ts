import { Router } from 'express';
import { z } from 'zod';
import {
  cancelBooking,
  confirmBooking,
  createPendingBooking,
  getBooking,
} from '../services/bookingService';

const createBookingSchema = z.object({
  showId: z.string().uuid(),
  seatIds: z.array(z.string().uuid()).min(1),
  userName: z.string().optional(),
  userEmail: z.string().email().optional(),
});

const confirmSchema = z.object({
  paymentRef: z.string().optional(),
});

export const bookingRouter = Router();

bookingRouter.post('/', async (req, res) => {
  const parse = createBookingSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ error: parse.error.flatten() });
  }

  try {
    const booking = await createPendingBooking(parse.data);
    res.status(201).json(booking);
  } catch (error: any) {
    if (error?.code === 'SEAT_UNAVAILABLE') {
      return res.status(409).json({ error: 'One or more seats are unavailable' });
    }
    console.error('Failed to create booking', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

bookingRouter.post('/:bookingId/confirm', async (req, res) => {
  const parse = confirmSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ error: parse.error.flatten() });
  }

  try {
    const booking = await confirmBooking(req.params.bookingId, parse.data.paymentRef);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found or expired' });
    }
    res.json(booking);
  } catch (error) {
    console.error('Failed to confirm booking', error);
    res.status(500).json({ error: 'Failed to confirm booking' });
  }
});

bookingRouter.post('/:bookingId/cancel', async (req, res) => {
  try {
    const booking = await cancelBooking(req.params.bookingId);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    console.error('Failed to cancel booking', error);
    res.status(500).json({ error: 'Failed to cancel booking' });
  }
});

bookingRouter.get('/:bookingId', async (req, res) => {
  try {
    const booking = await getBooking(req.params.bookingId);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    console.error('Failed to fetch booking', error);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});


