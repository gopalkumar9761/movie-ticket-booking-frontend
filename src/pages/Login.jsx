import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const { login } = useAuth();
  const nav = useNavigate();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const res = await api(`/auth/${mode}`, { method: 'POST', body: f });
      login(res);
      nav('/');
    } catch (ex) { setErr(ex.message); }
  };

  return (
    <form className="card form narrow" onSubmit={submit}>
      <h2>{mode === 'login' ? 'Login' : 'Create account'}</h2>
      {mode === 'register' && <input placeholder="Full name" value={f.name} onChange={set('name')} required />}
      <input type="email" placeholder="Email" value={f.email} onChange={set('email')} required />
      <input type="password" placeholder="Password (min 6)" value={f.password} onChange={set('password')} required />
      {err && <p className="error">{err}</p>}
      <button className="btn">{mode === 'login' ? 'Login' : 'Register'}</button>
      <p className="muted link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Login'}
      </p>
      <p className="muted small-text">Demo: user@demo.com / user123 &nbsp;|&nbsp; admin@demo.com / admin123</p>
    </form>
  );
}
