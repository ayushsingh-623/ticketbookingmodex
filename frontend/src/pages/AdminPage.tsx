import { type FormEvent, useState } from 'react';
import { api } from '../api';
import { useApp } from '../context/AppContext';

export function AdminPage() {
  const { shows, refreshShows, showsLoading } = useApp();
  const [form, setForm] = useState({
    title: '',
    description: '',
    startTime: '',
    venue: '',
    totalRows: 5,
    seatsPerRow: 10,
    priceCents: 1500,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(undefined);
    try {
      await api.createShow({
        ...form,
        totalRows: Number(form.totalRows),
        seatsPerRow: Number(form.seatsPerRow),
        priceCents: Number(form.priceCents),
      });
      await refreshShows();
      setForm({
        title: '',
        description: '',
        startTime: '',
        venue: '',
        totalRows: 5,
        seatsPerRow: 10,
        priceCents: 1500,
      });
    } catch (err: any) {
      console.error('Create show error:', err);
      const errorMessage = err.message || (typeof err === 'string' ? err : JSON.stringify(err));
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <h1>Admin: Create Show</h1>
      <form className="card form" onSubmit={submit}>
        <label>
          Title
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </label>
        <label>
          Description
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <label>
          Start Time
          <input
            type="datetime-local"
            value={form.startTime}
            onChange={(e) => setForm({ ...form, startTime: e.target.value })}
            required
          />
        </label>
        <label>
          Venue
          <input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
        </label>
        <div className="grid-3">
          <label>
            Rows
            <input
              type="number"
              min={1}
              value={form.totalRows}
              onChange={(e) => setForm({ ...form, totalRows: Number(e.target.value) })}
            />
          </label>
          <label>
            Seats / Row
            <input
              type="number"
              min={1}
              value={form.seatsPerRow}
              onChange={(e) => setForm({ ...form, seatsPerRow: Number(e.target.value) })}
            />
          </label>
          <label>
            Price (cents)
            <input
              type="number"
              min={1}
              value={form.priceCents}
              onChange={(e) => setForm({ ...form, priceCents: Number(e.target.value) })}
            />
          </label>
        </div>
        <button type="submit" disabled={submitting}>
          {submitting ? 'Creating…' : 'Create Show'}
        </button>
        {error && <div className="error">{error}</div>}
      </form>

      <section>
        <h2>Existing Shows</h2>
        {showsLoading ? <p>Loading…</p> : null}
        <div className="card-list">
          {shows.map((show) => (
            <div key={show.id} className="card">
              <div className="card-title">{show.title}</div>
              <div className="muted">{new Date(show.startTime).toLocaleString()}</div>
              <div>{show.venue}</div>
              <div className="muted">
                Seats: {show.totalRows * show.seatsPerRow}, Price: {(show.priceCents / 100).toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}


