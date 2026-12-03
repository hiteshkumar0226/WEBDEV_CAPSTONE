import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import DoctorCard from '../components/DoctorCard';
import { Loader, Empty, Pagination } from '../components/common';

export default function Doctors() {
  const [params, setParams] = useSearchParams();
  const [specializations, setSpecializations] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(params.get('search') || '');

  const filters = Object.fromEntries(params.entries());

  useEffect(() => {
    api.get('/doctors/specializations').then((r) => setSpecializations(r.data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get('/doctors', { params: { limit: 9, ...Object.fromEntries(params.entries()) } })
      .then((r) => {
        setDoctors(r.data.data);
        setMeta(r.data.meta);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [params]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  return (
    <>
      <h1>Find a doctor</h1>
      <div className="filters card">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update('search', search.trim());
          }}
        >
          <input placeholder="Search by name..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        <select value={filters.specialization || ''} onChange={(e) => update('specialization', e.target.value)}>
          <option value="">All specializations</option>
          {specializations.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select value={filters.maxFees || ''} onChange={(e) => update('maxFees', e.target.value)}>
          <option value="">Any fees</option>
          <option value="300">Up to ₹300</option>
          <option value="500">Up to ₹500</option>
          <option value="800">Up to ₹800</option>
          <option value="1000">Up to ₹1000</option>
        </select>
        <select value={filters.sort || '-rating'} onChange={(e) => update('sort', e.target.value)}>
          <option value="-rating">Top rated</option>
          <option value="fees">Fees: low to high</option>
          <option value="-fees">Fees: high to low</option>
          <option value="experience">Most experienced</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <Empty>{error}</Empty>
      ) : doctors.length === 0 ? (
        <Empty>No doctors match your filters.</Empty>
      ) : (
        <>
          <p className="muted small">{meta?.total} doctor(s) found</p>
          <div className="grid">
            {doctors.map((d) => (
              <DoctorCard key={d._id} doctor={d} />
            ))}
          </div>
          <Pagination meta={meta} onChange={(p) => update('page', String(p))} />
        </>
      )}
    </>
  );
}
