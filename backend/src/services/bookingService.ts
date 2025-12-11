import { BookingStatus, SeatState } from '@prisma/client';
import { prisma } from '../prisma';
import { config } from '../config';

type CreateBookingInput = {
  showId: string;
  seatIds: string[];
  userName?: string;
  userEmail?: string;
};

const holdExpiry = () => new Date(Date.now() + config.bookingHoldSeconds * 1000);

export async function createPendingBooking(input: CreateBookingInput) {
  return prisma.$transaction(async (tx) => {
    const show = await tx.show.findUnique({ where: { id: input.showId } });
    if (!show) {
      throw new Error('SHOW_NOT_FOUND');
    }

    const seats = await tx.seat.findMany({
      where: { id: { in: input.seatIds }, showId: input.showId },
      select: { id: true, state: true },
    });

    if (seats.length !== input.seatIds.length) {
      const err: any = new Error('Seat(s) missing');
      err.code = 'SEAT_UNAVAILABLE';
      throw err;
    }

    const unavailable = seats.some((s) => s.state !== SeatState.AVAILABLE);
    if (unavailable) {
      const err: any = new Error('Seat busy');
      err.code = 'SEAT_UNAVAILABLE';
      throw err;
    }

    const expiresAt = holdExpiry();

    const update = await tx.seat.updateMany({
      where: { id: { in: input.seatIds } },
      data: { state: SeatState.HELD, holdExpiresAt: expiresAt },
    });

    if (update.count !== input.seatIds.length) {
      const err: any = new Error('Seat busy');
      err.code = 'SEAT_UNAVAILABLE';
      throw err;
    }

    const booking = await tx.booking.create({
      data: {
        showId: input.showId,
        status: BookingStatus.PENDING,
        userName: input.userName,
        userEmail: input.userEmail,
        expiresAt,
        totalCents: show.priceCents * input.seatIds.length,
      },
    });

    await tx.bookingSeat.createMany({
      data: input.seatIds.map((seatId) => ({ seatId, bookingId: booking.id })),
    });

    return booking;
  });
}

export async function confirmBooking(bookingId: string, paymentRef?: string) {
  const now = new Date();
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { seats: true },
    });

    if (
      !booking ||
      booking.status !== BookingStatus.PENDING ||
      (booking.expiresAt && booking.expiresAt < now)
    ) {
      return null;
    }

    const seatIds = booking.seats.map((s) => s.seatId);

    await tx.seat.updateMany({
      where: { id: { in: seatIds } },
      data: { state: SeatState.BOOKED, holdExpiresAt: null },
    });

    return tx.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.CONFIRMED, paymentRef },
      include: {
        seats: {
          include: { seat: true },
        },
      },
    });
  });
}

export async function cancelBooking(bookingId: string) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { seats: true },
    });
    if (!booking) return null;

    if (booking.status === BookingStatus.PENDING) {
      const seatIds = booking.seats.map((s) => s.seatId);
      await tx.seat.updateMany({
        where: { id: { in: seatIds } },
        data: { state: SeatState.AVAILABLE, holdExpiresAt: null },
      });
    }

    return tx.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.FAILED },
      include: { seats: { include: { seat: true } } },
    });
  });
}

export async function getBooking(bookingId: string) {
  return prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      seats: {
        include: { seat: true },
      },
      show: true,
    },
  });
}

