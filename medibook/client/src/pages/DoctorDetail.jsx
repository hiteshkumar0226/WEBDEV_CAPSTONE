import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Loader, Empty, Stars, initials, formatTime } from '../components/common';

const toISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Next 14 days for the date picker
const nextDays = () =>
  Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

export default function DoctorDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(toISO(new Date()));
  const [slots, setSlots] = useState({ slots: [], day: '' });
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selected, setSelected] = useState('');
  const [reason, setReason] = useState('');
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    Promise.all([api.get(`/doctors/${id}`), api.get(`/doctors/${id}/reviews`)])
      .then(([d, r]) => {
        setDoctor(d.data.data);
        setReviews(r.data.data);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const loadSlots = () => {
    setSlotsLoading(true);
    setSelected('');
    api
      .get(`/doctors/${id}/slots`, { params: { date } })
      .then((r) => setSlots(r.data.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setSlotsLoading(false));
  };

  useEffect(loadSlots, [id, date]); // eslint-disable-line react-hooks/exhaustive-deps

  const book = async () => {
    if (!user) return navigate('/login', { state: { from: { pathname: `/doctors/${id}` } } });
    if (user.role !== 'patient') return toast.error('Only patients can book appointments');
    if (!selected) return toast.error('Please choose a time slot');

    setBooking(true);
    try {
      const { data } = await api.post('/appointments', { doctorId: id, date, timeSlot: selected, reason });
      toast.success(`${data.message} (${data.data.appointmentId})`);
      navigate('/my-appointments');
    } catch (err) {
      toast.error(getErrorMessage(err));
      loadSlots();
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <Loader />;
  if (!doctor) return <Empty>Doctor not found.</Empty>;

  const info = doctor.doctorInfo;
  const isPast = (t) => date === toISO(new Date()) && t <= new Date().toTimeString().slice(0, 5);

  return (
    <div className="detail-layout">
      <div>
        <div className="card">
          <div className="doctor-card-head">
            <div className="avatar avatar-lg">{initials(doctor.name)}</div>
            <div>
              <h1 className="no-margin">{doctor.name}</h1>
              <p className="muted">
                {info.specialization} · {info.qualification}
              </p>
              <Stars value={info.rating} />{' '}
              <small className="muted">
                {info.rating} ({info.numReviews} reviews)
              </small>
            </div>
          </div>
          <p>{info.about || 'No description provided.'}</p>
          <div className="info-grid">
            <div>
              <small className="muted">Experience</small>
              <strong>{info.experience} years</strong>
            </div>
            <div>
              <small className="muted">Fees</small>
              <strong>₹{info.fees}</strong>
            </div>
            <div>
              <small className="muted">Available</small>
              <strong>{info.availableDays.join(', ')}</strong>
            </div>
            <div>
              <small className="muted">Clinic</small>
              <strong>{info.clinicAddress || '—'}</strong>
            </div>
          </div>
        </div>

        <div className="card">
          <h3>Patient reviews</h3>
          {reviews.length === 0 ? (
            <p className="muted">No reviews yet.</p>
          ) : (
            reviews.map((r) => (
              <div key={r._id} className="review">
                <div>
                  <strong>{r.patient?.name || 'Patient'}</strong> <Stars value={r.rating} />
                </div>
                {r.comment && <p>{r.comment}</p>}
                <small className="muted">{new Date(r.createdAt).toLocaleDateString()}</small>
              </div>
            ))
          )}
        </div>
      </div>

      <aside className="card booking-card">
        <h3>Book an appointment</h3>
        <label>Choose a date</label>
        <div className="date-strip">
          {nextDays().map((d) => {
            const iso = toISO(d);
            return (
              <button key={iso} className={`date-pill ${iso === date ? 'active' : ''}`} onClick={() => setDate(iso)}>
                <small>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</small>
                <strong>{d.getDate()}</strong>
              </button>
            );
          })}
        </div>

        <label>Available slots</label>
        {slotsLoading ? (
          <Loader text="Checking slots..." />
        ) : slots.slots.length === 0 ? (
          <p className="muted small">Doctor is not available on {slots.day}. Pick another date.</p>
        ) : (
          <div className="slots">
            {slots.slots.map((s) => {
              const disabled = !s.available || isPast(s.time);
              return (
                <button
                  key={s.time}
                  disabled={disabled}
                  className={`slot ${selected === s.time ? 'active' : ''}`}
                  onClick={() => setSelected(s.time)}
                >
                  {formatTime(s.time)}
                </button>
              );
            })}
          </div>
        )}

        <label>Reason for visit (optional)</label>
        <textarea rows={3} value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} />

        <button className="btn btn-primary btn-block" onClick={book} disabled={booking}>
          {booking ? 'Booking...' : `Book for ₹${info.fees}`}
        </button>
        {!user && <p className="muted small center">You’ll be asked to log in first.</p>}
      </aside>
    </div>
  );
}
