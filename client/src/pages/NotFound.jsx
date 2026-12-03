import { Link } from 'react-router-dom';
import { Compass, Home, ShoppingBag } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] bg-[#fbfaf7]">
      <div className="container-page flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-700">
          <Compass size={30} />
        </span>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.22em] text-brand-700">
          404 · Page not found
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold">
          This aisle does not exist.
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
          The page you are looking for may have moved, or the link might be
          incomplete. Let’s get you back to something useful.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">
            <Home size={16} /> Go home
          </Link>
          <Link to="/shop" className="btn-secondary">
            <ShoppingBag size={16} /> Browse products
          </Link>
        </div>
      </div>
    </div>
  );
}
