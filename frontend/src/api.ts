import type { Booking, Seat, Show } from './types';

// Use proxy in dev, direct URL in production
const API_BASE = import.meta.env.VITE_API_BASE || (import.meta.env.DEV ? '/api' : 'http://localhost:4000');

async function http<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${path}`;
  console.log('API Request:', url, options.method || 'GET');
  
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      const errorMsg = typeof body.error === 'string' 
        ? body.error 
        : (body.error?.message || JSON.stringify(body.error) || `Request failed: ${res.status}`);
      throw new Error(errorMsg);
    }
    
    return res.json();
  } catch (error) {
    console.error('API Error:', error);
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error(`Cannot connect to backend at ${API_BASE}. Make sure the backend is running on port 4000.`);
    }
    throw error;
  }
}

export const api = {
  listShows: () => http<Show[]>('/shows'),
  listSeats: (showId: string) => http<Seat[]>(`/shows/${showId}/seats`),
  createShow: (payload: Partial<Show>) =>
    http<Show>('/admin/shows', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createBooking: (payload: { showId: string; seatIds: string[]; userName?: string; userEmail?: string }) =>
    http<Booking>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  confirmBooking: (bookingId: string, paymentRef?: string) =>
    http<Booking>(`/bookings/${bookingId}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ paymentRef }),
    }),
  cancelBooking: (bookingId: string) =>
    http<Booking>(`/bookings/${bookingId}/cancel`, { method: 'POST' }),
  getBooking: (bookingId: string) => http<Booking>(`/bookings/${bookingId}`),
};


