import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function ShowsPage() {
  const { shows, showsLoading, showsError, refreshShows } = useApp();

  useEffect(() => {
    refreshShows();
  }, [refreshShows]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Shows</h1>
        <button onClick={refreshShows} disabled={showsLoading}>
          {showsLoading ? 'Loading...' : 'Refresh'}
        </button>
      </div>
      {showsLoading && <p>Loading shows…</p>}
      {showsError && (
        <div className="error">
          <strong>Error:</strong> {showsError}
        </div>
      )}
      <div className="card-list">
        {shows.map((show) => (
          <Link key={show.id} to={`/shows/${show.id}`} className="card link-card">
            <div className="card-title">{show.title}</div>
            <div className="muted">{new Date(show.startTime).toLocaleString()}</div>
            <div className="muted">{show.venue}</div>
            {show.availability ? (
              <div className="chips">
                <span className="chip green">Available {show.availability.available}</span>
                <span className="chip amber">Held {show.availability.held}</span>
                <span className="chip gray">Booked {show.availability.booked}</span>
              </div>
            ) : null}
          </Link>
        ))}
        {!showsLoading && !showsError && !shows.length && (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
            <p>No shows yet. Go to Admin page to create one!</p>
          </div>
        )}
      </div>
    </div>
  );
}


