import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Heart,
  ImageOff,
  Minus,
  PackageCheck,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { productApi, reviewApi } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';
import RatingStars from '../components/RatingStars.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { PageLoader } from '../components/Loader.jsx';
import { formatDate, formatCurrency } from '../utils/format.js';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isWishlisted } = useShop();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ average: 0, count: 0, breakdown: [] });
  const [related, setRelated] = useState([]);
  const [myReview, setMyReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: '',
    comment: '',
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setProduct(null);
    setMyReview(null);
    setReviews([]);
    setRelated([]);

    productApi
      .get(id)
      .then(async ({ data }) => {
        if (!active) return;
        setProduct(data.product);
        setSelectedImage(data.product.images?.[0] || '');
        setQuantity(1);

        const categorySlug = data.product.category?.slug;
        const requests = [
          reviewApi.forProduct(data.product._id),
          categorySlug
            ? productApi.list({ category: categorySlug, limit: 4 })
            : Promise.resolve({ data: { products: [] } }),
        ];
        if (user) requests.push(reviewApi.mine(data.product._id));

        const [reviewResponse, relatedResponse, mineResponse] =
          await Promise.all(requests);
        if (!active) return;

        setReviews(reviewResponse.data.reviews);
        setSummary(reviewResponse.data.summary);
        setRelated(
          relatedResponse.data.products.filter(
            (item) => item._id !== data.product._id
          )
        );
        if (mineResponse) setMyReview(mineResponse.data.review);
      })
      .catch((error) => {
        if (active) {
          setNotFound(true);
          if (error.response?.status !== 404) {
            toast.error('Could not load this product.');
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, user]);

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please sign in to add items to your cart.');
      navigate('/login', { state: { from: { pathname: `/product/${id}` } } });
      return;
    }
    setAdding(true);
    try {
      const result = await addToCart(product._id, quantity);
      toast.success(result.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add to cart.');
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (!user) {
      toast.error('Please sign in to save items.');
      navigate('/login');
      return;
    }
    try {
      const result = await toggleWishlist(product._id);
      toast.success(result.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update wishlist.');
    }
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await reviewApi.create(product._id, reviewForm);
      setMyReview(data.review);
      setReviewForm({ rating: 5, title: '', comment: '' });
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <PageLoader label="Loading product..." />;

  if (notFound || !product) {
    return (
      <div className="container-page py-20">
        <div className="card mx-auto max-w-lg p-10 text-center">
          <h1 className="font-display text-2xl font-semibold">
            Product not found
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            This product may have been removed or is no longer available.
          </p>
          <Link to="/shop" className="btn-primary mt-6">
            Back to shop
          </Link>
        </div>
      </div>
    );
  }

  const discount =
    product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100
        )
      : 0;
  const wished = isWishlisted(product._id);

  return (
    <div className="container-page py-8 sm:py-12">
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-brand-700">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-brand-700">
          Shop
        </Link>
        <span>/</span>
        <span className="truncate text-slate-700">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card">
            <div className="aspect-square">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full place-items-center text-slate-300">
                  <ImageOff size={64} />
                </div>
              )}
            </div>
            {discount > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-rose-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                {discount}% off
              </span>
            )}
          </div>

          {product.images?.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {product.images.map((image) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === image
                      ? 'border-brand-600'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={image}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-brand-50 px-3 py-1 font-bold uppercase tracking-wide text-brand-800">
              {product.category?.name}
            </span>
            {product.featured && (
              <span className="rounded-full bg-amber-50 px-3 py-1 font-bold uppercase tracking-wide text-amber-700">
                Featured
              </span>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <RatingStars
              rating={product.ratingAverage}
              count={product.ratingCount}
              size={17}
            />
            <a
              href="#reviews"
              className="text-xs font-semibold text-brand-700 hover:text-brand-800"
            >
              Read reviews
            </a>
            {product.brand && (
              <span className="text-xs text-slate-400">by {product.brand}</span>
            )}
          </div>

          <div className="mt-5 flex items-end gap-3">
            <p className="text-3xl font-bold text-ink">
              {formatCurrency(product.price)}
            </p>
            {discount > 0 && (
              <p className="pb-1 text-sm text-slate-400 line-through">
                {formatCurrency(product.compareAtPrice)}
              </p>
            )}
          </div>

          <p className="mt-5 text-sm leading-7 text-slate-600">
            {product.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold ${
                product.stock > 0
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {product.stock > 0 ? <Check size={13} /> : <Minus size={13} />}
              {product.stock > 0
                ? product.stock <= 5
                  ? `Only ${product.stock} left`
                  : 'In stock'
                : 'Out of stock'}
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Truck size={14} /> Free shipping over ₹999
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <RotateCcw size={14} /> 7-day returns
            </span>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                disabled={quantity <= 1}
                className="grid h-11 w-11 place-items-center rounded-full text-slate-500 transition hover:bg-slate-50 disabled:opacity-40"
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span className="min-w-10 text-center text-sm font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((value) => Math.min(product.stock, value + 1))
                }
                disabled={quantity >= product.stock}
                className="grid h-11 w-11 place-items-center rounded-full text-slate-500 transition hover:bg-slate-50 disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={adding || product.stock === 0}
              className="btn-primary h-11 flex-1 px-6 sm:flex-none"
            >
              <ShoppingCart size={18} />
              {adding ? 'Adding...' : 'Add to cart'}
            </button>

            <button
              type="button"
              onClick={handleWishlist}
              className={`btn-secondary h-11 px-5 ${
                wished ? 'text-rose-500 ring-rose-200' : ''
              }`}
            >
              <Heart size={18} fill={wished ? 'currentColor' : 'none'} />
              {wished ? 'Saved' : 'Wishlist'}
            </button>
          </div>

          <div className="mt-6 grid gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-xs text-slate-500 sm:grid-cols-3">
            <span className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-brand-700" /> Secure demo checkout
            </span>
            <span className="flex items-center gap-2">
              <PackageCheck size={16} className="text-brand-700" /> Tracked orders
            </span>
            <span className="flex items-center gap-2">
              <BadgeCheck size={16} className="text-brand-700" /> Verified reviews
            </span>
          </div>
        </div>
      </div>

      <section id="reviews" className="mt-16 scroll-mt-24">
        <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
          <div>
            <p className="section-eyebrow">Customer feedback</p>
            <h2 className="section-title mt-2">Reviews &amp; ratings</h2>

            <div className="card mt-5 p-5">
              <div className="flex items-end gap-3">
                <p className="text-5xl font-bold">{summary.average || 0}</p>
                <div className="pb-1">
                  <RatingStars rating={summary.average} size={16} />
                  <p className="mt-1 text-xs text-slate-500">
                    {summary.count} approved review
                    {summary.count === 1 ? '' : 's'}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                {summary.breakdown.map((row) => (
                  <div key={row.rating} className="flex items-center gap-2">
                    <span className="w-3 text-xs font-semibold text-slate-500">
                      {row.rating}
                    </span>
                    <Star size={11} className="fill-amber-400 text-amber-400" />
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-amber-400"
                        style={{
                          width: `${
                            summary.count
                              ? Math.round((row.count / summary.count) * 100)
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                    <span className="w-5 text-right text-xs text-slate-400">
                      {row.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            {myReview ? (
              <div className="card mb-6 border-brand-100 bg-brand-50/50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">Your review</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {myReview.isApproved
                        ? 'Your review is published.'
                        : 'Your review is awaiting admin approval.'}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                      myReview.isApproved
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {myReview.isApproved ? 'Published' : 'Pending'}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <RatingStars rating={myReview.rating} size={14} />
                  <span className="text-xs text-slate-400">
                    {formatDate(myReview.createdAt)}
                  </span>
                </div>
                {myReview.title && (
                  <p className="mt-2 text-sm font-semibold">{myReview.title}</p>
                )}
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {myReview.comment}
                </p>
              </div>
            ) : user ? (
              <form
                onSubmit={handleReviewSubmit}
                className="card mb-6 space-y-4 p-5"
              >
                <div>
                  <h3 className="text-base font-semibold">Share your experience</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Reviews are published after an admin approves them.
                  </p>
                </div>
                <div>
                  <p className="label">Your rating</p>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() =>
                          setReviewForm((form) => ({ ...form, rating }))
                        }
                        className="rounded p-0.5"
                        aria-label={`${rating} star rating`}
                      >
                        <Star
                          size={24}
                          className={
                            rating <= reviewForm.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-slate-200 text-slate-200'
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="review-title">
                    Review title
                  </label>
                  <input
                    id="review-title"
                    value={reviewForm.title}
                    onChange={(event) =>
                      setReviewForm((form) => ({
                        ...form,
                        title: event.target.value,
                      }))
                    }
                    placeholder="A short summary"
                    className="input-field"
                    maxLength={120}
                  />
                </div>
                <div>
                  <label className="label" htmlFor="review-comment">
                    Your review
                  </label>
                  <textarea
                    id="review-comment"
                    required
                    minLength={5}
                    rows={4}
                    value={reviewForm.comment}
                    onChange={(event) =>
                      setReviewForm((form) => ({
                        ...form,
                        comment: event.target.value,
                      }))
                    }
                    placeholder="What did you like or dislike?"
                    className="input-field resize-none"
                    maxLength={1200}
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="btn-primary"
                >
                  {submittingReview ? 'Submitting...' : 'Submit review'}
                </button>
              </form>
            ) : (
              <div className="card mb-6 flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <p className="text-sm font-semibold">Bought this item?</p>
                  <p className="text-xs text-slate-500">
                    Sign in to leave a review and rating.
                  </p>
                </div>
                <Link to="/login" className="btn-secondary">
                  Sign in to review
                </Link>
              </div>
            )}

            {reviews.length === 0 ? (
              <div className="card p-8 text-center">
                <p className="text-sm font-semibold">No approved reviews yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Be the first to share your thoughts once you have the product.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <article key={review._id} className="card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
                            {review.user?.name?.charAt(0).toUpperCase() || 'C'}
                          </span>
                          <div>
                            <p className="text-sm font-semibold">
                              {review.user?.name || 'Customer'}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {formatDate(review.createdAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <RatingStars rating={review.rating} size={13} />
                        {review.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-emerald-600">
                            <BadgeCheck size={12} /> Verified purchase
                          </span>
                        )}
                      </div>
                    </div>
                    {review.title && (
                      <h4 className="mt-3 text-sm font-semibold">
                        {review.title}
                      </h4>
                    )}
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="section-eyebrow">You may also like</p>
              <h2 className="section-title mt-2">More from this category</h2>
            </div>
            <Link
              to={`/shop?category=${product.category?.slug}`}
              className="text-sm font-semibold text-brand-700"
            >
              View category →
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.slice(0, 3).map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}

      <Link
        to="/shop"
        className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-700"
      >
        <ArrowLeft size={16} /> Back to all products
      </Link>
    </div>
  );
}
