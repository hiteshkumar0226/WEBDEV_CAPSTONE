import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { Loader, StatCard } from '../../components/common';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/stats').then((r) => setStats(r.data.data));
  }, []);

  if (!stats) return <Loader />;
  const max = Math.max(1, ...stats.doctorsBySpecialization.map((s) => s.count));

  return (
    <>
      <h1>Admin dashboard</h1>
      <div className="stats">
        <StatCard label="Patients" value={stats.users.patients} tone="primary" />
        <StatCard label="Approved doctors" value={stats.users.doctors} tone="ok" />
        <StatCard label="Doctors awaiting approval" value={stats.users.pendingDoctors} tone="warn" />
        <StatCard label="Total appointments" value={stats.appointments.total} />
        <StatCard label="Completed" value={stats.appointments.completed} tone="ok" />
        <StatCard label="Revenue (completed)" value={`₹${stats.revenue}`} />
      </div>

      {stats.users.pendingDoctors > 0 && (
        <div className="notice">
          {stats.users.pendingDoctors} doctor(s) waiting for approval. <Link to="/admin/doctors">Review now →</Link>
        </div>
      )}

      <div className="two-col">
        <div className="card">
          <h3>Appointments by status</h3>
          {['pending', 'confirmed', 'completed', 'cancelled', 'rejected'].map((s) => (
            <div className="bar-row" key={s}>
              <span>{s}</span>
              <div className="bar">
                <div
                  className={`bar-fill badge-${s}`}
                  style={{ width: `${(stats.appointments[s] / Math.max(1, stats.appointments.total)) * 100}%` }}
                />
              </div>
              <strong>{stats.appointments[s]}</strong>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>Doctors by specialization</h3>
          {stats.doctorsBySpecialization.length === 0 && <p className="muted">No approved doctors yet.</p>}
          {stats.doctorsBySpecialization.map((s) => (
            <div className="bar-row" key={s.specialization}>
              <span>{s.specialization}</span>
              <div className="bar">
                <div className="bar-fill" style={{ width: `${(s.count / max) * 100}%` }} />
              </div>
              <strong>{s.count}</strong>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
