import { BookingStatus, PrismaClient, SeatState } from '@prisma/client';
import { config } from '../config';

const intervalMs = 10_000;

export function startExpiryWorker(prisma: PrismaClient) {
  setInterval(async () => {
    const now = new Date();
    try {
      await prisma.$transaction(async (tx) => {
        const expired = await tx.booking.findMany({
          where: {
            status: BookingStatus.PENDING,
            expiresAt: { lte: now },
          },
          include: { seats: true },
        });

        if (!expired.length) {
          return;
        }

        const seatIds = expired.flatMap((b) => b.seats.map((s) => s.seatId));
        if (seatIds.length) {
          await tx.seat.updateMany({
            where: { id: { in: seatIds } },
            data: { state: SeatState.AVAILABLE, holdExpiresAt: null },
          });
        }

        await tx.booking.updateMany({
          where: { id: { in: expired.map((b) => b.id) } },
          data: { status: BookingStatus.FAILED },
        });
      });
    } catch (error) {
      // We intentionally swallow to keep the worker alive; logs help debugging.
      console.error('Expiry worker failed', error);
    }
  }, intervalMs);
}


