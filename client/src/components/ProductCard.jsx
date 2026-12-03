import { Link, useNavigate } from 'react-router-dom';
import { Heart, ImageOff, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import RatingStars from './RatingStars.jsx';
import { formatCurrency } from '../utils/format.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isWishlisted } = useShop();
  const navigate = useNavigate();
  const wished = isWishlisted(product._id);
  const discount =
    product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100
        )
      : 0;

  const handleWishlist = async (event) => {
    event.preventDefault();
    event.stopPropagation();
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

  const handleAdd = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      toast.error('Please sign in to add items to your cart.');
      navigate('/login');
      return;
    }
    try {
      const result = await addToCart(product._id, 1);
      toast.success(result.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add to cart.');
    }
  };

  return (
    <Link
      to={`/product/${product.slug || product._id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-soft"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-slate-300">
            <ImageOff size={42} />
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-2">
          {discount > 0 && (
            <span className="rounded-full bg-rose-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              {discount}% off
            </span>
          )}
          {product.featured && (
            <span className="rounded-full bg-ink/85 px-2.5 py-1 text-[11px] font-semibold text-white">
              Featured
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow-sm transition hover:scale-105 ${
            wished ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500'
          }`}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={17} fill={wished ? 'currentColor' : 'none'} />
        </button>

        {product.stock === 0 && (
          <div className="absolute inset-0 grid place-items-center bg-white/65 backdrop-blur-[2px]">
            <span className="rounded-full bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wide text-white">
              Out of stock
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-brand-700">
            {product.category?.name || 'ShopNest'}
          </span>
          <RatingStars
            rating={product.ratingAverage}
            count={product.ratingCount}
            compact
          />
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold leading-5 text-ink">
          {product.name}
        </h3>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="text-base font-bold text-ink">
              {formatCurrency(product.price)}
            </p>
            {discount > 0 && (
              <p className="text-xs text-slate-400 line-through">
                {formatCurrency(product.compareAtPrice)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={product.stock === 0}
            className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700 transition hover:bg-brand-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Add to cart"
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </Link>
  );
}
