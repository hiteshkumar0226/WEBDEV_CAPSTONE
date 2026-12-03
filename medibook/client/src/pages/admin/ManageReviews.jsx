import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../api/axios';
import { Loader, Empty, Stars } from '../../components/common';

export default function ManageReviews() {
  const [reviews, setReviews] = useState(null);

  const load = () =>
    api
      .get('/admin/reviews')
      .then((r) => setReviews(r.data.data))
      .catch((err) => toast.error(getErrorMessage(err)));

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this review? The doctor rating will be recalculated.')) return;
    try {
      await api.delete(`/admin/reviews/${id}`);
      toast.success('Review deleted');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (!reviews) return <Loader />;

  return (
    <>
      <h1>Reviews moderation</h1>
      {reviews.length === 0 ? (
        <Empty>No reviews yet.</Empty>
      ) : (
        <div className="list">
          {reviews.map((r) => (
            <div key={r._id} className="card review-admin">
              <div>
                <Stars value={r.rating} />
                <p>{r.comment || <em className="muted">No comment</em>}</p>
                <small className="muted">
                  {r.patient?.name || 'Deleted user'} → {r.doctor?.name || 'Deleted doctor'} ·{' '}
                  {new Date(r.createdAt).toLocaleDateString()}
                </small>
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => remove(r._id)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
