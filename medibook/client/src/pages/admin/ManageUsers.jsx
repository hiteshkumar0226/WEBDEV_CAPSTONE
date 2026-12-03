import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../api/axios';
import { Loader, Empty, Pagination } from '../../components/common';

export default function ManageUsers() {
  const [filters, setFilters] = useState({ role: '', status: '', search: '' });
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    const params = { page, limit: 10 };
    Object.entries(filters).forEach(([k, v]) => v && (params[k] = v));
    api
      .get('/admin/users', { params })
      .then((r) => {
        setUsers(r.data.data);
        setMeta(r.data.meta);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [filters, page]);

  useEffect(load, [load]);

  const setFilter = (k, v) => {
    setFilters({ ...filters, [k]: v });
    setPage(1);
  };

  const toggleBlock = async (u) => {
    try {
      const { data } = await api.patch(`/admin/users/${u._id}/status`, { isActive: !u.isActive });
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name}? Their appointments and reviews will also be deleted. This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${u._id}`);
      toast.success('User deleted');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <h1>Users</h1>
      <div className="filters card">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFilter('search', searchInput.trim());
          }}
        >
          <input placeholder="Search name or email..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        </form>
        <select value={filters.role} onChange={(e) => setFilter('role', e.target.value)}>
          <option value="">All roles</option>
          <option value="patient">Patients</option>
          <option value="doctor">Doctors</option>
        </select>
        <select value={filters.status} onChange={(e) => setFilter('status', e.target.value)}>
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : users.length === 0 ? (
        <Empty>No users found.</Empty>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <strong>{u.name}</strong>
                    <br />
                    <small className="muted">{u.email}</small>
                  </td>
                  <td>
                    <span className="badge">{u.role}</span>
                  </td>
                  <td>{u.phone || '—'}</td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${u.isActive ? 'badge-confirmed' : 'badge-rejected'}`}>
                      {u.isActive ? 'active' : 'blocked'}
                    </span>
                  </td>
                  <td className="actions">
                    <button className="btn btn-light btn-sm" onClick={() => toggleBlock(u)}>
                      {u.isActive ? 'Block' : 'Unblock'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(u)}>
                      Delete
                    </button>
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
