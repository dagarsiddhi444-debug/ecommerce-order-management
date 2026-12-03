import { Link } from 'react-router-dom';
import { Heart, Instagram, Mail, ShoppingBag } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-700 text-white">
              <ShoppingBag size={18} />
            </span>
            <span className="font-display text-2xl font-semibold">ShopNest</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-500">
            Everyday essentials, thoughtfully picked. A full-stack demo store
            built for the Full Stack Web Development capstone.
          </p>
          <div className="mt-5 flex items-center gap-3 text-slate-400">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-50">
              <Instagram size={17} />
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-50">
              <Mail size={17} />
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-50">
              <Heart size={17} />
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-ink">
            Shop
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-500">
            <li>
              <Link className="hover:text-brand-700" to="/shop">
                All products
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-700" to="/shop?category=electronics">
                Electronics
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-700" to="/shop?category=fashion">
                Fashion
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-700" to="/shop?category=home-living">
                Home &amp; Living
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-ink">
            Account
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-500">
            <li>
              <Link className="hover:text-brand-700" to="/profile">
                My profile
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-700" to="/orders">
                Order history
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-700" to="/wishlist">
                Wishlist
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-700" to="/cart">
                Shopping cart
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-ink">
            Demo notes
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-500">
            <li>No real payments are processed.</li>
            <li>Reviews are moderated by an admin.</li>
            <li>Free shipping over ₹999.</li>
            <li>Built with React, Express &amp; MongoDB.</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100 py-5">
        <div className="container-page flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} ShopNest. Capstone project.</p>
          <p>Demo checkout · No real payment gateway</p>
        </div>
      </div>
    </footer>
  );
}
