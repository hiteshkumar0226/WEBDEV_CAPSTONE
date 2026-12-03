import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../api/axios';
import { Loader, Empty, Pagination, StatusBadge, formatDate, formatTime } from '../../components/common';

export default function AllAppointments() {
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    api
      .get('/admin/appointments', { params: { status: status || undefined, date: date || undefined, page, limit: 10 } })
      .then((r) => {
        setItems(r.data.data);
        setMeta(r.data.meta);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [status, date, page]);

  useEffect(load, [load]);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this appointment on behalf of the clinic?')) return;
    try {
      await api.patch(`/appointments/${id}/cancel`);
      toast.success('Appointment cancelled');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <h1>All appointments</h1>
      <div className="filters card">
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {['pending', 'confirmed', 'completed', 'cancelled', 'rejected'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setPage(1);
          }}
        />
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
                <th>Doctor</th>
                <th>When</th>
                <th>Fees</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a._id}>
                  <td>{a.appointmentId}</td>
                  <td>{a.patient?.name || '—'}</td>
                  <td>
                    {a.doctor?.name || '—'}
                    <br />
                    <small className="muted">{a.doctor?.doctorInfo?.specialization}</small>
                  </td>
                  <td>
                    {formatDate(a.date)}
                    <br />
                    <small>{formatTime(a.timeSlot)}</small>
                  </td>
                  <td>₹{a.fees}</td>
                  <td>
                    <StatusBadge status={a.status} />
                  </td>
                  <td>
                    {['pending', 'confirmed'].includes(a.status) && (
                      <button className="btn btn-light btn-sm" onClick={() => cancel(a._id)}>
                        Cancel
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
    </>
  );
}
