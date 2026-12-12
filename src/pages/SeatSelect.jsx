import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, fmtTime } from '../api.js';

export default function SeatSelect() {
  const { id } = useParams();
  const nav = useNavigate();
  const [show, setShow] = useState(null);
  const [seats, setSeats] = useState([]);
  const [sel, setSel] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api(`/shows/${id}/seats`).then(setSeats).catch((e) => setErr(e.message));

  useEffect(() => {
    api(`/shows/${id}`).then(setShow).catch((e) => setErr(e.message));
    load();
    const t = setInterval(load, 8000); // live availability
    return () => clearInterval(t);
  }, [id]);

  const toggle = (s) => {
    if (s.status !== 'AVAILABLE') return;
    setSel((p) => (p.includes(s.id) ? p.filter((x) => x !== s.id) : p.length >= 6 ? p : [...p, s.id]));
  };

  const rows = seats.reduce((m, s) => { (m[s.label[0]] ||= []).push(s); return m; }, {});
  const chosen = seats.filter((s) => sel.includes(s.id));
  const total = chosen.reduce((a, s) => a + s.price, 0);

  const lock = async () => {
    setBusy(true); setErr('');
    try {
      const b = await api('/bookings/lock', { method: 'POST', body: { showId: Number(id), seatIds: sel } });
      nav(`/pay/${b.id}`);
    } catch (e) {
      setErr(e.message); setSel([]); load();
    } finally { setBusy(false); }
  };

  return (
    <>
      {show && (
        <div className="card">
          <h2>{show.movieTitle}</h2>
          <p className="muted">{show.theatreName}, {show.city} • {show.screenName} • {fmtTime(show.startTime)}</p>
        </div>
      )}
      <div className="card center">
        <div className="screen">SCREEN</div>
        {Object.entries(rows).map(([r, list]) => (
          <div className="seat-row" key={r}>
            <span className="row-label">{r}</span>
            {list.map((s) => (
              <button
                key={s.id}
                title={`${s.label} • ${s.category} • ₹${s.price}`}
                className={`seat ${s.category.toLowerCase()} ${s.status.toLowerCase()} ${sel.includes(s.id) ? 'selected' : ''}`}
                onClick={() => toggle(s)}
                disabled={s.status !== 'AVAILABLE'}
              >{s.label.slice(1)}</button>
            ))}
          </div>
        ))}
        <div className="legend">
          <span><i className="seat silver" /> Silver</span>
          <span><i className="seat gold" /> Gold</span>
          <span><i className="seat premium" /> Premium</span>
          <span><i className="seat selected" /> Selected</span>
          <span><i className="seat booked" /> Taken</span>
        </div>
      </div>

      {err && <p className="error">{err}</p>}
      <div className="card bar">
        <div>
          {chosen.length ? <><strong>{chosen.map((s) => s.label).join(', ')}</strong> — ₹{total}</> : <span className="muted">Select up to 6 seats</span>}
        </div>
        <button className="btn" disabled={!sel.length || busy} onClick={lock}>{busy ? 'Locking…' : 'Proceed to Pay'}</button>
      </div>
    </>
  );
}
