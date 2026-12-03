import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axios';

export const homeFor = (role) => ({ admin: '/admin', doctor: '/doctor/dashboard' })[role] || '/doctors';

const DEMO = [
  { label: 'Patient', email: 'patient@medibook.com' },
  { label: 'Doctor', email: 'ananya@medibook.com' },
  { label: 'Admin', email: 'admin@medibook.com' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(location.state?.from?.pathname || homeFor(user.role), { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={onSubmit}>
        <h2>Login</h2>
        <p className="muted">Sign in to manage your appointments.</p>

        <label>Email</label>
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <label>Password</label>
        <input
          type="password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <button className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Login'}
        </button>

        <div className="demo-box">
          <small className="muted">Demo accounts (after running the seed script):</small>
          <div className="demo-buttons">
            {DEMO.map((d) => (
              <button
                type="button"
                key={d.label}
                className="btn btn-light btn-sm"
                onClick={() => setForm({ email: d.email, password: 'password123' })}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <p className="center small">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </div>
  );
}
