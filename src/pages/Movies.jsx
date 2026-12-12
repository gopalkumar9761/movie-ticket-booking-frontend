import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const GENRES = ['', 'Action', 'Comedy', 'Drama', 'Sci-Fi', 'Thriller', 'Animation'];
const hue = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;

export default function Movies() {
  const [q, setQ] = useState('');
  const [genre, setGenre] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ content: [], totalPages: 0 });
  const [err, setErr] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      api(`/movies?q=${encodeURIComponent(q)}&genre=${encodeURIComponent(genre)}&page=${page}&size=8`)
        .then(setData).catch((e) => setErr(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [q, genre, page]);

  return (
    <>
      <div className="toolbar">
        <input placeholder="Search movies…" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} />
        <select value={genre} onChange={(e) => { setGenre(e.target.value); setPage(0); }}>
          {GENRES.map((g) => <option key={g} value={g}>{g || 'All genres'}</option>)}
        </select>
      </div>
      {err && <p className="error">{err} — is the backend running on port 8080?</p>}
      <div className="grid">
        {data.content.map((m) => (
          <Link to={`/movie/${m.id}`} key={m.id} className="card movie">
            <div className="poster" style={{ background: `linear-gradient(135deg, hsl(${hue(m.title)},70%,40%), hsl(${(hue(m.title) + 60) % 360},70%,25%))` }}>
              <span>{m.title}</span>
            </div>
            <div className="meta">
              <strong>{m.title}</strong>
              <span className="muted">{m.genre} • {m.language} • {m.durationMin}m</span>
            </div>
          </Link>
        ))}
      </div>
      {data.content.length === 0 && !err && <p className="muted">No movies found.</p>}
      {data.totalPages > 1 && (
        <div className="pager">
          <button className="btn small ghost" disabled={page === 0} onClick={() => setPage(page - 1)}>Prev</button>
          <span>Page {page + 1} / {data.totalPages}</span>
          <button className="btn small ghost" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  );
}
