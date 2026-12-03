import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Loader, Empty, Pagination, StatCard, StatusBadge, formatDate, formatTime } from '../../components/common';

const TABS = ['', 'pending', 'confirmed', 'completed', 'cancelled', 'rejected'];

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('pending');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rxFor, setRxFor] = useState(null);
  const [rx, setRx] = useState({ prescription: '', doctorNotes: '' });

  const loadStats = () => api.get('/doctors/me/stats').then((r) => setStats(r.data.data)).catch(() => {});

  const load = useCallback(() => {
    setLoading(true);
    api
      .get('/appointments/doctor', { params: { status: status || undefined, date: date || undefined, page, limit: 8 } })
      .then((r) => {
        setItems(r.data.data);
        setMeta(r.data.meta);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [status, date, page]);

  useEffect(() => {
    loadStats();
  }, []);
  useEffect(load, [load]);

  const refresh = () => {
    load();
    loadStats();
  };

  const changeStatus = async (id, next) => {
    try {
      const { data } = await api.patch(`/appointments/${id}/status`, { status: next });
      toast.success(data.message);
      refresh();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const cancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await api.patch(`/appointments/${id}/cancel`);
      toast.success('Appointment cancelled');
      refresh();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const openRx = (a) => {
    setRxFor(a);
    setRx({ prescription: a.prescription || '', doctorNotes: a.doctorNotes || '' });
  };

  const saveRx = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/appointments/${rxFor._id}/prescription`, rx);
      toast.success('Prescription saved');
      setRxFor(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (!user.doctorInfo?.isApproved) {
    return (
      <div className="card notice-card">
        <h2>Awaiting approval ⏳</h2>
        <p>
          Your doctor profile is under review by the admin. Patients will be able to find and book you once it’s
          approved. Meanwhile you can complete your practice settings.
        </p>
      </div>
    );
  }

  return (
    <>
      <h1>Welcome, {user.name}</h1>
      {stats && (
        <div className="stats">
          <StatCard label="Today's appointments" value={stats.today} tone="primary" />
          <StatCard label="Pending requests" value={stats.pending} tone="warn" />
          <StatCard label="Confirmed" value={stats.confirmed} />
          <StatCard label="Completed" value={stats.completed} tone="ok" />
          <StatCard label="Earnings" value={`₹${stats.earnings}`} />
          <StatCard label="Rating" value={`${stats.rating} ★ (${stats.numReviews})`} />
        </div>
      )}

      <div className="section-head">
        <div className="tabs">
          {TABS.map((t) => (
            <button
              key={t || 'all'}
              className={status === t ? 'active' : ''}
              onClick={() => {
                setStatus(t);
                setPage(1);
              }}
            >
              {t || 'all'}
            </button>
          ))}
        </div>
        <div className="inline">
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setPage(1);
            }}
          />
          {date && (
            <button className="btn btn-light btn-sm" onClick={() => setDate('')}>
              Clear
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : items.length === 0 ? (
        <Empty>No appointments found.</Empty>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Date & time</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a._id}>
                  <td>{a.appointmentId}</td>
                  <td>
                    <strong>{a.patient?.name}</strong>
                    <br />
                    <small className="muted">{a.patient?.phone || a.patient?.email}</small>
                  </td>
                  <td>
                    {formatDate(a.date)}
                    <br />
                    <small>{formatTime(a.timeSlot)}</small>
                  </td>
                  <td className="small">{a.reason || '—'}</td>
                  <td>
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="actions">
                    {a.status === 'pending' && (
                      <>
                        <button className="btn btn-primary btn-sm" onClick={() => changeStatus(a._id, 'confirmed')}>
                          Confirm
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => changeStatus(a._id, 'rejected')}>
                          Reject
                        </button>
                      </>
                    )}
                    {a.status === 'confirmed' && (
                      <>
                        <button className="btn btn-primary btn-sm" onClick={() => changeStatus(a._id, 'completed')}>
                          Mark completed
                        </button>
                        <button className="btn btn-light btn-sm" onClick={() => cancel(a._id)}>
                          Cancel
                        </button>
                      </>
                    )}
                    {['confirmed', 'completed'].includes(a.status) && (
                      <button className="btn btn-outline btn-sm" onClick={() => openRx(a)}>
                        {a.prescription ? 'Edit Rx' : 'Add Rx'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={meta} onChange={setPage} />

      {rxFor && (
        <div className="modal-backdrop" onClick={() => setRxFor(null)}>
          <form className="card modal" onClick={(e) => e.stopPropagation()} onSubmit={saveRx}>
            <h3>Prescription · {rxFor.patient?.name}</h3>
            <label>Prescription</label>
            <textarea
              rows={6}
              required
              placeholder={'e.g.\nParacetamol 500mg - 1 tab twice daily x 3 days'}
              value={rx.prescription}
              onChange={(e) => setRx({ ...rx, prescription: e.target.value })}
            />
            <label>Notes for patient</label>
            <textarea rows={2} value={rx.doctorNotes} onChange={(e) => setRx({ ...rx, doctorNotes: e.target.value })} />
            <div className="modal-actions">
              <button type="button" className="btn btn-light" onClick={() => setRxFor(null)}>
                Close
              </button>
              <button className="btn btn-primary">Save</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
