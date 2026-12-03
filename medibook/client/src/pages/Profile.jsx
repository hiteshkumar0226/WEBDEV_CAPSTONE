import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name || '',
    phone: user.phone || '',
    gender: user.gender || '',
    dateOfBirth: user.dateOfBirth ? user.dateOfBirth.slice(0, 10) : '',
    address: user.address || '',
  });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/me', form);
      setUser(data.data);
      localStorage.setItem('medibook_user', JSON.stringify(data.data));
      toast.success(data.message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/change-password', pw);
      toast.success(data.message);
      setPw({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="two-col">
      <form className="card" onSubmit={save}>
        <h2>My profile</h2>
        <p className="muted">
          {user.email} · <span className="badge">{user.role}</span>
        </p>
        <label>Name</label>
        <input required value={form.name} onChange={set('name')} />
        <label>Phone</label>
        <input value={form.phone} onChange={set('phone')} />
        <label>Gender</label>
        <select value={form.gender} onChange={set('gender')}>
          <option value="">Prefer not to say</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
        <label>Date of birth</label>
        <input type="date" value={form.dateOfBirth} onChange={set('dateOfBirth')} />
        <label>Address</label>
        <textarea rows={2} value={form.address} onChange={set('address')} />
        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>

      <form className="card" onSubmit={changePassword}>
        <h2>Change password</h2>
        <label>Current password</label>
        <input
          type="password"
          required
          value={pw.currentPassword}
          onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
        />
        <label>New password</label>
        <input
          type="password"
          required
          minLength={6}
          value={pw.newPassword}
          onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
        />
        <button className="btn btn-outline">Update password</button>
      </form>
    </div>
  );
}
