import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import DoctorCard from '../components/DoctorCard';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const [specializations, setSpecializations] = useState([]);
  const [topDoctors, setTopDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    api.get('/doctors/specializations').then((r) => setSpecializations(r.data.data)).catch(() => {});
    api.get('/doctors', { params: { limit: 3, sort: '-rating' } }).then((r) => setTopDoctors(r.data.data)).catch(() => {});
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    navigate(`/doctors?search=${encodeURIComponent(search)}`);
  };

  return (
    <>
      <section className="hero">
        <div>
          <h1>
            Book trusted doctors, <span className="accent">without the waiting room.</span>
          </h1>
          <p className="lead">
            Search verified specialists, see real-time slot availability, and manage every appointment and prescription
            in one place.
          </p>
          <form className="hero-search" onSubmit={onSearch}>
            <input
              placeholder="Search a doctor by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="btn btn-primary">Search</button>
          </form>
          {!user && (
            <p className="muted small">
              Are you a doctor? <Link to="/register?role=doctor">Join MediBook</Link>
            </p>
          )}
        </div>
        <div className="hero-panel">
          <div className="hero-stat">
            <strong>3</strong> roles: Patient · Doctor · Admin
          </div>
          <div className="hero-stat">
            <strong>24×7</strong> online booking
          </div>
          <div className="hero-stat">
            <strong>0</strong> double bookings, slots lock instantly
          </div>
        </div>
      </section>

      <section>
        <h2 className="section-title">Browse by specialization</h2>
        <div className="chips">
          {specializations.map((s) => (
            <Link key={s} className="chip" to={`/doctors?specialization=${encodeURIComponent(s)}`}>
              {s}
            </Link>
          ))}
        </div>
      </section>

      {topDoctors.length > 0 && (
        <section>
          <div className="section-head">
            <h2 className="section-title">Top-rated doctors</h2>
            <Link to="/doctors">View all →</Link>
          </div>
          <div className="grid">
            {topDoctors.map((d) => (
              <DoctorCard key={d._id} doctor={d} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="section-title">How it works</h2>
        <div className="steps">
          <div className="card step">
            <span>1</span>
            <h3>Find a doctor</h3>
            <p className="muted">Filter by specialization, fees and rating.</p>
          </div>
          <div className="card step">
            <span>2</span>
            <h3>Pick a slot</h3>
            <p className="muted">See only free slots for the day you choose.</p>
          </div>
          <div className="card step">
            <span>3</span>
            <h3>Get treated</h3>
            <p className="muted">Doctor confirms, consults and adds your prescription.</p>
          </div>
        </div>
      </section>
    </>
  );
}
