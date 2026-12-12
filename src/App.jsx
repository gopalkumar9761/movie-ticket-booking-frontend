import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Movies from './pages/Movies.jsx';
import MovieDetail from './pages/MovieDetail.jsx';
import SeatSelect from './pages/SeatSelect.jsx';
import Payment from './pages/Payment.jsx';
import MyBookings from './pages/MyBookings.jsx';
import Login from './pages/Login.jsx';
import Admin from './pages/Admin.jsx';

function Nav() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <nav className="nav">
      <Link to="/" className="brand">🎬 TicketBook</Link>
      <div className="nav-right">
        {user && <Link to="/my-bookings">My Bookings</Link>}
        {user?.role === 'ADMIN' && <Link to="/admin">Admin</Link>}
        {user ? (
          <>
            <span className="muted">Hi, {user.name}</span>
            <button className="btn small ghost" onClick={() => { logout(); nav('/'); }}>Logout</button>
          </>
        ) : (
          <Link className="btn small" to="/login">Login</Link>
        )}
      </div>
    </nav>
  );
}

function Private({ children, admin }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <Nav />
      <main className="container">
        <Routes>
          <Route path="/" element={<Movies />} />
          <Route path="/login" element={<Login />} />
          <Route path="/movie/:id" element={<MovieDetail />} />
          <Route path="/show/:id" element={<Private><SeatSelect /></Private>} />
          <Route path="/pay/:id" element={<Private><Payment /></Private>} />
          <Route path="/my-bookings" element={<Private><MyBookings /></Private>} />
          <Route path="/admin" element={<Private admin><Admin /></Private>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
