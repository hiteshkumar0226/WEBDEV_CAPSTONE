import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../api/axios';
import { Loader, Empty, Pagination, StatusBadge, formatDate, formatTime } from '../../components/common';

const TABS = ['', 'pending', 'confirmed', 'completed', 'cancelled', 'rejected'];

export default function MyAppointments() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewFor, setReviewFor] = useState(null);
  const [review, setReview] = useState({ rating: 5, comment: '' });

  const load = useCallback(() => {
    setLoading(true);
    api
      .get('/appointments/my', { params: { status: status || undefined, page, limit: 8 } })
      .then((r) => {
        setItems(r.data.data);
        setMeta(r.data.meta);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [status, page]);

  useEffect(load, [load]);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await api.patch(`/appointments/${id}/cancel`);
      toast.success('Appointment cancelled');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/reviews', { appointmentId: reviewFor._id, ...review, rating: Number(review.rating) });
      toast.success(data.message);
      setReviewFor(null);
      setReview({ rating: 5, comment: '' });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <div className="section-head">
        <h1>My appointments</h1>
        <Link to="/doctors" className="btn btn-primary">
          + Book new
        </Link>
      </div>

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

      {loading ? (
        <Loader />
      ) : items.length === 0 ? (
        <Empty>No appointments here yet.</Empty>
      ) : (
        <div className="list">
          {items.map((a) => (
            <div key={a._id} className="card appt">
              <div className="appt-main">
                <div>
                  <small className="muted">{a.appointmentId}</small>
                  <h3>{a.doctor?.name || 'Doctor removed'}</h3>
                  <p className="muted">{a.doctor?.doctorInfo?.specialization}</p>
                </div>
                <div className="appt-when">
                  <strong>{formatDate(a.date)}</strong>
                  <span>{formatTime(a.timeSlot)}</span>
                  <StatusBadge status={a.status} />
                </div>
              </div>
              {a.reason && (
                <p className="small">
                  <strong>Reason:</strong> {a.reason}
                </p>
              )}
              {a.prescription && (
                <div className="prescription">
                  <strong>Prescription</strong>
                  <pre>{a.prescription}</pre>
                  {a.doctorNotes && <small className="muted">Notes: {a.doctorNotes}</small>}
                </div>
              )}
              <div className="appt-actions">
                <span className="muted small">Fees: ₹{a.fees}</span>
                {['pending', 'confirmed'].includes(a.status) && (
                  <button className="btn btn-danger btn-sm" onClick={() => cancel(a._id)}>
                    Cancel
                  </button>
                )}
                {a.status === 'completed' && !a.isReviewed && (
                  <button className="btn btn-outline btn-sm" onClick={() => setReviewFor(a)}>
                    ★ Rate doctor
                  </button>
                )}
                {a.isReviewed && <span className="muted small">✓ Reviewed</span>}
              </div>
            </div>
          ))}
        </div>
      )}
      <Pagination meta={meta} onChange={setPage} />

      {reviewFor && (
        <div className="modal-backdrop" onClick={() => setReviewFor(null)}>
          <form className="card modal" onClick={(e) => e.stopPropagation()} onSubmit={submitReview}>
            <h3>Rate {reviewFor.doctor?.name}</h3>
            <div className="star-picker">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  className={n <= review.rating ? 'on' : ''}
                  onClick={() => setReview({ ...review, rating: n })}
                >
                  ★
                </button>
              ))}
            </div>
            <label>Comment (optional)</label>
            <textarea
              rows={3}
              maxLength={500}
              value={review.comment}
              onChange={(e) => setReview({ ...review, comment: e.target.value })}
            />
            <div className="modal-actions">
              <button type="button" className="btn btn-light" onClick={() => setReviewFor(null)}>
                Close
              </button>
              <button className="btn btn-primary">Submit review</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
