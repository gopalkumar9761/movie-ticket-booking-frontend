import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, fmtTime } from '../api.js';

export default function Payment() {
  const { id } = useParams();
  const nav = useNavigate();
  const [b, setB] = useState(null);
  const [deadline, setDeadline] = useState(0);
  const [left, setLeft] = useState(0);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const apply = (data) => { setB(data); setDeadline(Date.now() + data.secondsLeft * 1000); };

  useEffect(() => { api(`/bookings/${id}`).then(apply).catch((e) => setErr(e.message)); }, [id]);

  useEffect(() => {
    if (!b || b.status !== 'PENDING') return;
    const t = setInterval(() => setLeft(Math.max(0, Math.floor((deadline - Date.now()) / 1000))), 500);
    return () => clearInterval(t);
  }, [b, deadline]);

  const act = async (action) => {
    setBusy(true); setErr('');
    try { apply(await api(`/bookings/${id}/${action}`, { method: 'POST' })); }
    catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  if (!b) return err ? <p className="error">{err}</p> : <p className="muted">Loading…</p>;

  const expired = b.status === 'PENDING' && left <= 0 && deadline > 0 && Date.now() > deadline;
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');

  return (
    <div className="card narrow">
      <h2>{b.status === 'CONFIRMED' ? '✅ Booking Confirmed' : 'Complete your booking'}</h2>
      <p><strong>{b.movieTitle}</strong></p>
      <p className="muted">{b.theatreName}, {b.city}<br />{fmtTime(b.showTime)}</p>
      <p>Seats: <strong>{b.seats.join(', ')}</strong></p>
      <p>Amount: <strong>₹{b.totalAmount}</strong></p>
      <p className="muted">Booking ID: {b.bookingRef} • Status: {b.status}</p>

      {b.status === 'PENDING' && !expired && (
        <>
          <p className="timer">Seats held for {mm}:{ss}</p>
          <button className="btn" disabled={busy} onClick={() => act('pay')}>Pay ₹{b.totalAmount}</button>{' '}
          <button className="btn ghost" disabled={busy} onClick={() => act('cancel')}>Cancel</button>
        </>
      )}
      {(expired || b.status === 'EXPIRED') && (
        <>
          <p className="error">Your seat hold expired.</p>
          <button className="btn" onClick={() => nav('/')}>Book again</button>
        </>
      )}
      {b.status === 'CONFIRMED' && (
        <>
          <p className="success">Payment successful (demo). Enjoy the show 🍿</p>
          <Link className="btn" to="/my-bookings">View my bookings</Link>
        </>
      )}
      {b.status === 'CANCELLED' && <p className="muted">This booking was cancelled.</p>}
      {err && <p className="error">{err}</p>}
    </div>
  );
}
