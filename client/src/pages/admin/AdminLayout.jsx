import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Star,
  Tags,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
];

export default function AdminLayout() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-b border-slate-200 bg-ink text-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between p-5">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
              <ShoppingBag size={18} />
            </span>
            <div>
              <p className="font-display text-xl font-semibold leading-none">
                ShopNest
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
                Admin console
              </p>
            </div>
          </Link>
          <Link
            to="/"
            className="rounded-full p-2 text-white/50 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Back to store"
          >
            <ArrowLeft size={18} />
          </Link>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:space-y-1 lg:overflow-visible lg:px-3 lg:pb-0">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-600 text-white'
                    : 'text-white/65 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <link.icon size={17} />
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden p-4 lg:absolute lg:bottom-0 lg:left-0 lg:right-0 lg:block">
          <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
            <p className="text-sm font-semibold">{user?.name}</p>
            <p className="truncate text-[11px] text-white/45">{user?.email}</p>
            <Link
              to="/"
              className="mt-3 flex items-center gap-2 text-xs font-semibold text-brand-300 hover:text-brand-200"
            >
              <ArrowLeft size={13} /> Back to store
            </Link>
          </div>
        </div>
      </aside>

      <main className="min-w-0">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
