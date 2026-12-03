import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useShop } from '../context/ShopContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { PageLoader } from '../components/Loader.jsx';

export default function Wishlist() {
  const { wishlist, wishlistLoading } = useShop();

  if (wishlistLoading && wishlist.length === 0) {
    return <PageLoader label="Loading your wishlist..." />;
  }

  return (
    <div className="container-page py-8 sm:py-12">
      <div>
        <p className="section-eyebrow">Saved for later</p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          My wishlist
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {wishlist.length} saved product{wishlist.length === 1 ? '' : 's'}
        </p>
      </div>

      {wishlist.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Tap the heart on any product to keep it here for later."
            action={
              <Link to="/shop" className="btn-primary">
                Find something you love
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishlist.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
