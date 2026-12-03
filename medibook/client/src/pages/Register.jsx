import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { homeFor } from './Login';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [specializations, setSpecializations] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    gender: '',
    role: params.get('role') === 'doctor' ? 'doctor' : 'patient',
  });
  const [doc, setDoc] = useState({
    specialization: '',
    qualification: '',
    experience: 0,
    fees: 500,
    clinicAddress: '',
  });

  useEffect(() => {
    api.get('/doctors/specializations').then((r) => setSpecializations(r.data.data)).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setD = (k) => (e) => setDoc({ ...doc, [k]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { ...form };
      if (!payload.phone) delete payload.phone;
      if (form.role === 'doctor') {
        payload.doctorInfo = { ...doc, experience: Number(doc.experience), fees: Number(doc.fees) };
      }
      const { user, message } = await register(payload);
      toast.success(message);
      navigate(homeFor(user.role));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth-card wide" onSubmit={onSubmit}>
        <h2>Create an account</h2>

        <div className="role-switch">
          {['patient', 'doctor'].map((r) => (
            <button
              type="button"
              key={r}
              className={form.role === r ? 'active' : ''}
              onClick={() => setForm({ ...form, role: r })}
            >
              I am a {r}
            </button>
          ))}
        </div>

        <div className="form-grid">
          <div>
            <label>Full name</label>
            <input required value={form.name} onChange={set('name')} />
          </div>
          <div>
            <label>Email</label>
            <input type="email" required value={form.email} onChange={set('email')} />
          </div>
          <div>
            <label>Password (min 6 chars)</label>
            <input type="password" required minLength={6} value={form.password} onChange={set('password')} />
          </div>
          <div>
            <label>Phone</label>
            <input value={form.phone} onChange={set('phone')} placeholder="Optional" />
          </div>
          <div>
            <label>Gender</label>
            <select value={form.gender} onChange={set('gender')}>
              <option value="">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {form.role === 'doctor' && (
          <>
            <h3 className="sub-title">Professional details</h3>
            <div className="form-grid">
              <div>
                <label>Specialization</label>
                <select required value={doc.specialization} onChange={setD('specialization')}>
                  <option value="">Select...</option>
                  {specializations.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label>Qualification</label>
                <input value={doc.qualification} onChange={setD('qualification')} placeholder="MBBS, MD" />
              </div>
              <div>
                <label>Experience (years)</label>
                <input type="number" min="0" value={doc.experience} onChange={setD('experience')} />
              </div>
              <div>
                <label>Consultation fees (₹)</label>
                <input type="number" min="0" required value={doc.fees} onChange={setD('fees')} />
              </div>
              <div className="span-2">
                <label>Clinic address</label>
                <input value={doc.clinicAddress} onChange={setD('clinicAddress')} />
              </div>
            </div>
            <p className="notice">Doctor accounts become visible to patients after an admin approves them.</p>
          </>
        )}

        <button className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Register'}
        </button>
        <p className="center small">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
