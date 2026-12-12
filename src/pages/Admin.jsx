import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Admin() {
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [msg, setMsg] = useState('');
  const [m, setM] = useState({ title: '', genre: 'Action', language: 'English', durationMin: 120, description: '' });
  const [t, setT] = useState({ name: '', city: '' });
  const [s, setS] = useState({ movieId: '', theatreId: '', screenName: 'Screen 1', startTime: '', rows: 6, cols: 10, price: 200 });

  const refresh = () => {
    api('/movies?size=50').then((d) => setMovies(d.content));
    api('/theatres').then(setTheatres);
  };
  useEffect(refresh, []);

  const post = async (path, body, label) => {
    setMsg('');
    try { await api(path, { method: 'POST', body }); setMsg(`${label} added ✔`); refresh(); }
    catch (e) { setMsg('Error: ' + e.message); }
  };

  return (
    <>
      <h2>Admin Panel</h2>
      {msg && <p className={msg.startsWith('Error') ? 'error' : 'success'}>{msg}</p>}

      <form className="card form" onSubmit={(e) => { e.preventDefault(); post('/admin/movies', { ...m, durationMin: Number(m.durationMin) }, 'Movie'); }}>
        <h3>Add movie</h3>
        <input placeholder="Title" value={m.title} onChange={(e) => setM({ ...m, title: e.target.value })} required />
        <input placeholder="Genre" value={m.genre} onChange={(e) => setM({ ...m, genre: e.target.value })} />
        <input placeholder="Language" value={m.language} onChange={(e) => setM({ ...m, language: e.target.value })} />
        <input type="number" placeholder="Duration (min)" value={m.durationMin} onChange={(e) => setM({ ...m, durationMin: e.target.value })} />
        <textarea placeholder="Description" value={m.description} onChange={(e) => setM({ ...m, description: e.target.value })} />
        <button className="btn">Add movie</button>
      </form>

      <form className="card form" onSubmit={(e) => { e.preventDefault(); post('/admin/theatres', t, 'Theatre'); }}>
        <h3>Add theatre</h3>
        <input placeholder="Theatre name" value={t.name} onChange={(e) => setT({ ...t, name: e.target.value })} required />
        <input placeholder="City" value={t.city} onChange={(e) => setT({ ...t, city: e.target.value })} required />
        <button className="btn">Add theatre</button>
      </form>

      <form className="card form" onSubmit={(e) => {
        e.preventDefault();
        post('/admin/shows', { ...s, movieId: Number(s.movieId), theatreId: Number(s.theatreId), rows: Number(s.rows), cols: Number(s.cols), price: Number(s.price) }, 'Show');
      }}>
        <h3>Add show (seats are generated automatically)</h3>
        <select value={s.movieId} onChange={(e) => setS({ ...s, movieId: e.target.value })} required>
          <option value="">Select movie</option>
          {movies.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
        </select>
        <select value={s.theatreId} onChange={(e) => setS({ ...s, theatreId: e.target.value })} required>
          <option value="">Select theatre</option>
          {theatres.map((x) => <option key={x.id} value={x.id}>{x.name} — {x.city}</option>)}
        </select>
        <input placeholder="Screen" value={s.screenName} onChange={(e) => setS({ ...s, screenName: e.target.value })} required />
        <input type="datetime-local" value={s.startTime} onChange={(e) => setS({ ...s, startTime: e.target.value })} required />
        <div className="three">
          <input type="number" min="1" max="26" placeholder="Rows" value={s.rows} onChange={(e) => setS({ ...s, rows: e.target.value })} />
          <input type="number" min="1" max="30" placeholder="Seats per row" value={s.cols} onChange={(e) => setS({ ...s, cols: e.target.value })} />
          <input type="number" min="1" placeholder="Base price ₹" value={s.price} onChange={(e) => setS({ ...s, price: e.target.value })} />
        </div>
        <button className="btn">Add show</button>
      </form>
    </>
  );
}
