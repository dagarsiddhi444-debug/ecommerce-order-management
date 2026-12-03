import { useEffect, useState } from 'react';
import { BadgeCheck, Check, EyeOff, Star, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { reviewApi } from '../../api/index.js';
import RatingStars from '../../components/RatingStars.jsx';
import { PageLoader } from '../../components/Loader.jsx';
import { formatDate } from '../../utils/format.js';

const tabs = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'all', label: 'All reviews' },
];

export default function AdminReviews() {
  const [tab, setTab] = useState('pending');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadReviews = async (activeTab = tab) => {
    const params =
      activeTab === 'pending'
        ? { approved: 'false' }
        : activeTab === 'approved'
          ? { approved: 'true' }
          : {};
    const { data } = await reviewApi.adminList(params);
    setReviews(data.reviews);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params =
      tab === 'pending'
        ? { approved: 'false' }
        : tab === 'approved'
          ? { approved: 'true' }
          : {};
    reviewApi
      .adminList(params)
      .then(({ data }) => {
        if (active) setReviews(data.reviews);
      })
      .catch(() => {
        if (active) toast.error('Could not load reviews.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tab]);

  const toggleApproval = async (review) => {
    setBusyId(review._id);
    try {
      const { data } = await reviewApi.approve(review._id, !review.isApproved);
      toast.success(data.message);
      await loadReviews();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update review.');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (review) => {
    if (!window.confirm('Delete this review permanently?')) return;
    setBusyId(review._id);
    try {
      await reviewApi.remove(review._id);
      toast.success('Review deleted.');
      await loadReviews();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete review.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
          Community
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold">Reviews</h1>
        <p className="mt-1 text-sm text-slate-500">
          Approve genuine feedback before it appears on the storefront.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-1 rounded-full border border-slate-200 bg-white p-1 sm:w-fit">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              tab === item.key
                ? 'bg-brand-700 text-white'
                : 'text-slate-500 hover:bg-slate-50 hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <PageLoader label="Loading reviews..." />
      ) : reviews.length === 0 ? (
        <div className="card mt-5 p-10 text-center">
          <Star size={28} className="mx-auto text-slate-300" />
          <p className="mt-3 text-sm font-semibold">Nothing here right now</p>
          <p className="mt-1 text-xs text-slate-500">
            {tab === 'pending'
              ? 'All caught up — there are no reviews waiting for approval.'
              : 'No reviews match this tab yet.'}
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {reviews.map((review) => (
            <article key={review._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    <img
                      src={review.product?.images?.[0]}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {review.product?.name || 'Deleted product'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {review.user?.name || 'Customer'} · {review.user?.email}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <RatingStars rating={review.rating} size={13} />
                      <span className="text-[11px] text-slate-400">
                        {formatDate(review.createdAt)}
                      </span>
                      {review.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-emerald-600">
                          <BadgeCheck size={11} /> Verified
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                    review.isApproved
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {review.isApproved ? 'Approved' : 'Pending'}
                </span>
              </div>

              {review.title && (
                <h3 className="mt-4 text-sm font-semibold">{review.title}</h3>
              )}
              <p className="mt-1 text-sm leading-6 text-slate-600">
                {review.comment}
              </p>

              <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => toggleApproval(review)}
                  disabled={busyId === review._id}
                  className={review.isApproved ? 'btn-secondary' : 'btn-primary'}
                >
                  {review.isApproved ? (
                    <>
                      <EyeOff size={15} /> Unapprove
                    </>
                  ) : (
                    <>
                      <Check size={15} /> Approve &amp; publish
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => remove(review)}
                  disabled={busyId === review._id}
                  className="btn-ghost text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
