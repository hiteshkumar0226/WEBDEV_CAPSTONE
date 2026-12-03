import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Loader } from '../../components/common';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const ALL_SLOTS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];

export default function PracticeSettings() {
  const { setUser } = useAuth();
  const [specializations, setSpecializations] = useState([]);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/doctors/specializations').then((r) => setSpecializations(r.data.data));
    api.get('/doctors/me/profile').then((r) => setForm(r.data.data.doctorInfo));
  }, []);

  if (!form) return <Loader />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const toggle = (key, value) =>
    setForm({
      ...form,
      [key]: form[key].includes(value) ? form[key].filter((v) => v !== value) : [...form[key], value].sort(),
    });

  const save = async (e) => {
    e.preventDefault();
    if (!form.timeSlots.length) return toast.error('Select at least one time slot');
    setSaving(true);
    try {
      const payload = {
        specialization: form.specialization,
        qualification: form.qualification,
        experience: Number(form.experience),
        fees: Number(form.fees),
        about: form.about,
        clinicAddress: form.clinicAddress,
        availableDays: form.availableDays,
        timeSlots: form.timeSlots,
      };
      const { data } = await api.put('/doctors/me/profile', payload);
      setUser(data.data);
      localStorage.setItem('medibook_user', JSON.stringify(data.data));
      toast.success(data.message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card" onSubmit={save}>
      <h1>Practice settings</h1>
      <p className="muted">
        Status: {form.isApproved ? <span className="badge badge-confirmed">approved</span> : <span className="badge badge-pending">pending approval</span>}
      </p>
      <div className="form-grid">
        <div>
          <label>Specialization</label>
          <select value={form.specialization || ''} onChange={set('specialization')}>
            {specializations.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Qualification</label>
          <input value={form.qualification || ''} onChange={set('qualification')} />
        </div>
        <div>
          <label>Experience (years)</label>
          <input type="number" min="0" value={form.experience} onChange={set('experience')} />
        </div>
        <div>
          <label>Consultation fees (₹)</label>
          <input type="number" min="0" value={form.fees} onChange={set('fees')} />
        </div>
        <div className="span-2">
          <label>Clinic address</label>
          <input value={form.clinicAddress || ''} onChange={set('clinicAddress')} />
        </div>
        <div className="span-2">
          <label>About</label>
          <textarea rows={3} maxLength={1000} value={form.about || ''} onChange={set('about')} />
        </div>
      </div>

      <label>Working days</label>
      <div className="chips">
        {DAYS.map((d) => (
          <button
            type="button"
            key={d}
            className={`chip ${form.availableDays.includes(d) ? 'chip-on' : ''}`}
            onClick={() => toggle('availableDays', d)}
          >
            {d}
          </button>
        ))}
      </div>

      <label>Time slots (1 hour each)</label>
      <div className="chips">
        {ALL_SLOTS.map((s) => (
          <button
            type="button"
            key={s}
            className={`chip ${form.timeSlots.includes(s) ? 'chip-on' : ''}`}
            onClick={() => toggle('timeSlots', s)}
          >
            {s}
          </button>
        ))}
      </div>

      <button className="btn btn-primary" disabled={saving}>
        {saving ? 'Saving...' : 'Save settings'}
      </button>
    </form>
  );
}
