import { Link } from 'react-router-dom';
import { Stars, initials } from './common';

export default function DoctorCard({ doctor }) {
  const info = doctor.doctorInfo || {};
  return (
    <div className="card doctor-card">
      <div className="doctor-card-head">
        <div className="avatar">{initials(doctor.name)}</div>
        <div>
          <h3>{doctor.name}</h3>
          <p className="muted">{info.specialization}</p>
          <div className="rating-line">
            <Stars value={info.rating} /> <small className="muted">({info.numReviews || 0})</small>
          </div>
        </div>
      </div>
      <ul className="doctor-meta">
        <li>🎓 {info.qualification || '—'}</li>
        <li>🩺 {info.experience} yrs experience</li>
        <li>📍 {info.clinicAddress || '—'}</li>
      </ul>
      <div className="doctor-card-foot">
        <span className="fees">₹{info.fees}</span>
        <Link to={`/doctors/${doctor._id}`} className="btn btn-primary btn-sm">
          View & Book
        </Link>
      </div>
    </div>
  );
}
