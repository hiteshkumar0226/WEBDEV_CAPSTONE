import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../api/axios';
import { Loader, Empty, Pagination } from '../../components/common';

export default function ManageDoctors() {
  const [pending, setPending] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.get('/admin/doctors/pending'),
      api.get('/admin/users', { params: { role: 'doctor', approved: 'true', page, limit: 10 } }),
    ])
      .then(([p, all]) => {
        setPending(p.data.data);
        setDoctors(all.data.data);
        setMeta(all.data.meta);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(load, [load]);

  const setApproval = async (id, isApproved) => {
    try {
      const { data } = await api.patch(`/admin/doctors/${id}/approval`, { isApproved });
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;

  return (
    <>
      <h1>Doctors</h1>
      <h3>Pending approval ({pending.length})</h3>
      {pending.length === 0 ? (
        <Empty>No pending requests 🎉</Empty>
      ) : (
        <div className="grid">
          {pending.map((d) => (
            <div key={d._id} className="card">
              <h3>{d.name}</h3>
              <p className="muted">{d.email}</p>
              <ul className="doctor-meta">
                <li>🩺 {d.doctorInfo?.specialization}</li>
                <li>🎓 {d.doctorInfo?.qualification || '—'}</li>
                <li>
                  ⏱ {d.doctorInfo?.experience} yrs · ₹{d.doctorInfo?.fees}
                </li>
                <li>📍 {d.doctorInfo?.clinicAddress || '—'}</li>
              </ul>
              <button className="btn btn-primary btn-sm" onClick={() => setApproval(d._id, true)}>
                Approve
              </button>
            </div>
          ))}
        </div>
      )}

      <h3>Approved doctors</h3>
      <div className="table-wrap card">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Specialization</th>
              <th>Fees</th>
              <th>Rating</th>
              <th>Account</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d._id}>
                <td>
                  <strong>{d.name}</strong>
                  <br />
                  <small className="muted">{d.email}</small>
                </td>
                <td>{d.doctorInfo?.specialization}</td>
                <td>₹{d.doctorInfo?.fees}</td>
                <td>
                  {d.doctorInfo?.rating} ★ ({d.doctorInfo?.numReviews})
                </td>
                <td>{d.isActive ? 'Active' : 'Blocked'}</td>
                <td>
                  <button className="btn btn-light btn-sm" onClick={() => setApproval(d._id, false)}>
                    Revoke approval
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination meta={meta} onChange={setPage} />
    </>
  );
}
