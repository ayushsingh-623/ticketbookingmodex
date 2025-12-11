import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';
import { SeatGrid } from '../components/SeatGrid';
import { useApp } from '../context/AppContext';

export function ShowDetailPage() {
  const { showId } = useParams();
  const { shows, seats, loadSeats, seatsLoading, seatsError, setActiveBooking, activeBooking, refreshShows } =
    useApp();
  const show = useMemo(() => shows.find((s) => s.id === showId), [shows, showId]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [polling, setPolling] = useState<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (showId) loadSeats(showId);
    return () => {
      if (polling) clearInterval(polling);
    };
  }, [showId]);

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const book = async () => {
    if (!showId || selected.size === 0) return;
    setBookingLoading(true);
    setError(undefined);
    try {
      const booking = await api.createBooking({
        showId,
        seatIds: Array.from(selected),
      });
      setActiveBooking(booking);
      setSelected(new Set());
      await Promise.all([loadSeats(showId), refreshShows()]);
      const timer = setInterval(() => loadSeats(showId), 5000);
      setPolling(timer);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  const confirm = async () => {
    if (!activeBooking) return;
    setBookingLoading(true);
    try {
      const confirmed = await api.confirmBooking(activeBooking.id, 'demo-payment');
      if (confirmed) {
        setActiveBooking(confirmed);
      }
      if (showId) {
        await Promise.all([loadSeats(showId), refreshShows()]);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  const cancel = async () => {
    if (!activeBooking) return;
    setBookingLoading(true);
    try {
      await api.cancelBooking(activeBooking.id);
      setActiveBooking(undefined);
      if (showId) {
        await Promise.all([loadSeats(showId), refreshShows()]);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  const canConfirm = activeBooking?.status === 'PENDING';

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{show?.title || 'Show'}</h1>
          <div className="muted">{show ? new Date(show.startTime).toLocaleString() : null}</div>
          <div className="muted">{show?.venue}</div>
        </div>
        <button onClick={() => showId && loadSeats(showId)} disabled={seatsLoading}>
          Refresh seats
        </button>
      </div>
      {seatsError && <div className="error">{seatsError}</div>}
      {error && <div className="error">{error}</div>}
      {seatsLoading ? <p>Loading seats…</p> : null}
      <SeatGrid seats={seats} selected={selected} onToggle={toggle} />
      <div className="actions">
        <button onClick={book} disabled={bookingLoading || selected.size === 0}>
          Hold &amp; Book ({selected.size} seats)
        </button>
        {activeBooking ? (
          <>
            <div className="muted">
              Booking {activeBooking.id} — {activeBooking.status}
              {activeBooking.expiresAt
                ? ` • Expires ${new Date(activeBooking.expiresAt).toLocaleTimeString()}`
                : ''}
            </div>
            <button onClick={confirm} disabled={bookingLoading || !canConfirm}>
              Confirm (mock payment)
            </button>
            <button onClick={cancel} disabled={bookingLoading}>
              Cancel
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}

