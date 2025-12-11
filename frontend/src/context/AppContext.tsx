import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import type { Booking, Seat, Show } from '../types';

type AppContextState = {
  shows: Show[];
  showsLoading: boolean;
  showsError?: string;
  refreshShows: () => Promise<void>;
  seats: Seat[];
  seatsLoading: boolean;
  seatsError?: string;
  loadSeats: (showId: string) => Promise<void>;
  activeBooking?: Booking;
  setActiveBooking: (b?: Booking) => void;
};

const AppContext = createContext<AppContextState | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  console.log('AppProvider rendering...');
  const [shows, setShows] = useState<Show[]>([]);
  const [showsLoading, setShowsLoading] = useState(false);
  const [showsError, setShowsError] = useState<string>();

  const [seats, setSeats] = useState<Seat[]>([]);
  const [seatsLoading, setSeatsLoading] = useState(false);
  const [seatsError, setSeatsError] = useState<string>();

  const [activeBooking, setActiveBooking] = useState<Booking | undefined>();

  const refreshShows = useCallback(async () => {
    setShowsLoading(true);
    setShowsError(undefined);
    try {
      console.log('Fetching shows from API...');
      const data = await api.listShows();
      console.log('Shows fetched:', data);
      setShows(data);
    } catch (err: any) {
      console.error('Error fetching shows:', err);
      setShowsError(err.message || 'Failed to load shows');
    } finally {
      setShowsLoading(false);
    }
  }, []);

  const loadSeats = useCallback(async (showId: string) => {
    setSeatsLoading(true);
    setSeatsError(undefined);
    try {
      const data = await api.listSeats(showId);
      setSeats(data);
    } catch (err: any) {
      setSeatsError(err.message);
    } finally {
      setSeatsLoading(false);
    }
  }, []);

  useEffect(() => {
    console.log('AppProvider mounted, fetching shows...');
    refreshShows().catch((err) => {
      console.error('Failed to refresh shows on mount:', err);
    });
  }, [refreshShows]);

  const value = useMemo(
    () => ({
      shows,
      showsLoading,
      showsError,
      refreshShows,
      seats,
      seatsLoading,
      seatsError,
      loadSeats,
      activeBooking,
      setActiveBooking,
    }),
    [
      shows,
      showsLoading,
      showsError,
      seats,
      seatsLoading,
      seatsError,
      activeBooking,
      refreshShows,
      loadSeats,
      setActiveBooking,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}


