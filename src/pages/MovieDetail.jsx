import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, fmtTime } from '../api.js';

export default function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [cities, setCities] = useState([]);
  const [city, setCity] = useState('');
  const [shows, setShows] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    api(`/movies/${id}`).then(setMovie).catch((e) => setErr(e.message));
    api('/theatres/cities').then(setCities).catch(() => {});
  }, [id]);

  useEffect(() => {
    api(`/movies/${id}/shows?city=${encodeURIComponent(city)}`).then(setShows).catch((e) => setErr(e.message));
  }, [id, city]);

  const byTheatre = shows.reduce((m, s) => {
    const k = `${s.theatreName} (${s.city})`;
    (m[k] ||= []).push(s);
    return m;
  }, {});

  if (err) return <p className="error">{err}</p>;
  if (!movie) return <p className="muted">Loading…</p>;

  return (
    <>
      <div className="card detail">
        <h1>{movie.title}</h1>
        <p className="muted">{movie.genre} • {movie.language} • {movie.durationMin} min</p>
        <p>{movie.description}</p>
      </div>

      <div className="toolbar">
        <h2>Showtimes</h2>
        <select value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">All cities</option>
          {cities.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {Object.keys(byTheatre).length === 0 && <p className="muted">No upcoming shows.</p>}
      {Object.entries(byTheatre).map(([theatre, list]) => (
        <div className="card" key={theatre}>
          <strong>{theatre}</strong>
          <div className="chips">
            {list.map((s) => (
              <Link key={s.id} to={`/show/${s.id}`} className="chip">
                {fmtTime(s.startTime)}<small> • {s.screenName} • from ₹{s.basePrice}</small>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
