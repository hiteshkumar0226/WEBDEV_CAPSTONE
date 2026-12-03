import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Loader = ({ text = 'Loading...' }) => (
  <div className="loader">
    <span className="spinner" />
    {text}
  </div>
);

// Guards a route: requires login and (optionally) one of the given roles
export function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export const StatusBadge = ({ status }) => <span className={`badge badge-${status}`}>{status}</span>;

export const StatCard = ({ label, value, tone = 'default' }) => (
  <div className={`stat-card stat-${tone}`}>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </div>
);

export const Empty = ({ children }) => <div className="empty">{children}</div>;

export function Pagination({ meta, onChange }) {
  if (!meta || meta.pages <= 1) return null;
  return (
    <div className="pagination">
      <button className="btn btn-light" disabled={meta.page <= 1} onClick={() => onChange(meta.page - 1)}>
        ← Prev
      </button>
      <span>
        Page {meta.page} of {meta.pages}
      </span>
      <button className="btn btn-light" disabled={meta.page >= meta.pages} onClick={() => onChange(meta.page + 1)}>
        Next →
      </button>
    </div>
  );
}

export const Stars = ({ value = 0 }) => {
  const full = Math.round(value);
  return (
    <span className="stars" title={`${value} / 5`}>
      {'★'.repeat(full)}
      <span className="stars-off">{'★'.repeat(5 - full)}</span>
    </span>
  );
};

export const formatDate = (d) =>
  new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

export const formatTime = (t) => {
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
};

export const initials = (name = '') =>
  name
    .replace(/^Dr\.?\s*/i, '')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
