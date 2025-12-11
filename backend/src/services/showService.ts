import { Prisma, SeatState } from '@prisma/client';
import { prisma } from '../prisma';

type CreateShowInput = {
  title: string;
  description?: string;
  startTime: string;
  venue?: string;
  totalRows: number;
  seatsPerRow: number;
  priceCents: number;
};

const seatLabel = (row: number, seat: number) => `${String.fromCharCode(64 + row)}${seat}`;

export async function createShow(input: CreateShowInput) {
  return prisma.$transaction(async (tx) => {
    const show = await tx.show.create({
      data: {
        title: input.title,
        description: input.description,
        startTime: new Date(input.startTime),
        venue: input.venue,
        totalRows: input.totalRows,
        seatsPerRow: input.seatsPerRow,
        priceCents: input.priceCents,
      },
    });

    const seats: Prisma.SeatCreateManyInput[] = [];
    for (let row = 1; row <= input.totalRows; row += 1) {
      for (let seat = 1; seat <= input.seatsPerRow; seat += 1) {
        seats.push({
          showId: show.id,
          rowNumber: row,
          seatNumber: seat,
          label: seatLabel(row, seat),
        });
      }
    }

    await tx.seat.createMany({ data: seats });

    return { ...show, seatCount: seats.length };
  });
}

export async function listShows() {
  return prisma.show.findMany({ orderBy: { startTime: 'asc' } });
}

export async function listShowsWithAvailability() {
  const [shows, seatCounts] = await Promise.all([
    prisma.show.findMany({ orderBy: { startTime: 'asc' } }),
    prisma.seat.groupBy({
      by: ['showId', 'state'],
      _count: { _all: true },
    }),
  ]);

  return shows.map((show) => {
    const counts = seatCounts.filter((c) => c.showId === show.id);
    const available =
      counts.find((c) => c.state === SeatState.AVAILABLE)?._count._all ?? 0;
    const held = counts.find((c) => c.state === SeatState.HELD)?._count._all ?? 0;
    const booked =
      counts.find((c) => c.state === SeatState.BOOKED)?._count._all ?? 0;
    return {
      ...show,
      availability: {
        available,
        held,
        booked,
        total: available + held + booked,
      },
    };
  });
}

export async function listSeatsForShow(showId: string) {
  return prisma.seat.findMany({
    where: { showId },
    orderBy: [{ rowNumber: 'asc' }, { seatNumber: 'asc' }],
    select: {
      id: true,
      label: true,
      rowNumber: true,
      seatNumber: true,
      state: true,
      holdExpiresAt: true,
    },
  });
}


