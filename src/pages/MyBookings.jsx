import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fmtTime } from '../api.js';

export default function MyBookings() {
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');

  const load = () => api('/bookings/my').then(setList).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try { await api(`/bookings/${id}/cancel`, { method: 'POST' }); load(); }
    catch (e) { setErr(e.message); }
  };

  return (
    <>
      <h2>My Bookings</h2>
      {err && <p className="error">{err}</p>}
      {list.length === 0 && <p className="muted">No bookings yet.</p>}
      {list.map((b) => (
        <div className="card row-between" key={b.id}>
          <div>
            <strong>{b.movieTitle}</strong> <span className={`badge ${b.status.toLowerCase()}`}>{b.status}</span>
            <p className="muted">{b.theatreName}, {b.city} • {fmtTime(b.showTime)}</p>
            <p>Seats: {b.seats.join(', ')} • ₹{b.totalAmount} • <span className="muted">{b.bookingRef}</span></p>
          </div>
          <div>
            {b.status === 'PENDING' && <Link className="btn small" to={`/pay/${b.id}`}>Pay now</Link>}{' '}
            {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
              <button className="btn small ghost" onClick={() => cancel(b.id)}>Cancel</button>
            )}
          </div>
        </div>
      ))}
    </>
  );
}
