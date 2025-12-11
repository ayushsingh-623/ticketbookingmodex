export type ShowAvailability = {
  available: number;
  held: number;
  booked: number;
  total: number;
};

export type Show = {
  id: string;
  title: string;
  description?: string | null;
  startTime: string;
  venue?: string | null;
  totalRows: number;
  seatsPerRow: number;
  priceCents: number;
  availability?: ShowAvailability;
};

export type SeatState = 'AVAILABLE' | 'HELD' | 'BOOKED';

export type Seat = {
  id: string;
  label: string;
  rowNumber: number;
  seatNumber: number;
  state: SeatState;
  holdExpiresAt?: string | null;
};

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'FAILED';

export type Booking = {
  id: string;
  showId: string;
  status: BookingStatus;
  expiresAt?: string | null;
  totalCents?: number | null;
  paymentRef?: string | null;
  seats?: Array<{ seat: Seat }>;
};


