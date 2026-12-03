import { useEffect, useRef, useState } from 'react';
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';

const navLinkClass = ({ isActive }) =>
  `rounded-full px-3 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-brand-50 text-brand-800'
      : 'text-slate-600 hover:bg-slate-100 hover:text-ink'
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart, wishlist } = useShop();
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setUserOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setUserOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop');
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('You have been logged out.');
      navigate('/');
    } catch {
      toast.error('Could not log out. Please try again.');
    }
  };

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-ink px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-white/80 sm:text-xs">
        Free shipping on orders over ₹999 &nbsp;·&nbsp; Demo checkout — no real
        payments are taken
      </div>

      <div className="border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="container-page flex h-16 items-center gap-3 lg:h-[72px] lg:gap-6">
          <button
            type="button"
            className="btn-ghost -ml-2 p-2 lg:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Open navigation"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-700 text-white shadow-sm">
              <ShoppingBag size={18} />
            </span>
            <span className="font-display text-2xl font-semibold tracking-tight">
              ShopNest
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass}>
              Shop
            </NavLink>
            {user && (
              <NavLink to="/orders" className={navLinkClass}>
                My orders
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            )}
          </nav>

          <form
            onSubmit={submitSearch}
            className="relative ml-auto hidden max-w-sm flex-1 sm:block"
          >
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products..."
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
            />
          </form>

          <div className="ml-auto flex items-center gap-1 sm:ml-0">
            <Link
              to="/wishlist"
              className="relative rounded-full p-2.5 text-slate-600 transition hover:bg-slate-100 hover:text-rose-500"
              aria-label="Wishlist"
            >
              <Heart size={20} />
              {wishlist.length > 0 && (
                <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative rounded-full p-2.5 text-slate-600 transition hover:bg-slate-100 hover:text-brand-700"
              aria-label="Cart"
            >
              <ShoppingCart size={20} />
              {cart.itemCount > 0 && (
                <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-700 px-1 text-[10px] font-bold text-white">
                  {cart.itemCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative ml-1" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setUserOpen((open) => !open)}
                  className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-2.5 transition hover:bg-slate-50"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[100px] truncate text-sm font-semibold xl:block">
                    {user.name?.split(' ')[0]}
                  </span>
                  <ChevronDown size={14} className="text-slate-400" />
                </button>

                {userOpen && (
                  <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-2xl border border-slate-100 bg-white p-1.5 shadow-soft">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                    </div>
                    <Link
                      to="/profile"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                    >
                      <User size={16} /> Profile
                    </Link>
                    <Link
                      to="/orders"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                    >
                      <Package size={16} /> My orders
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                      >
                        <LayoutDashboard size={16} /> Admin dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut size={16} /> Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="ml-1 hidden items-center gap-2 sm:flex">
                <Link to="/login" className="btn-ghost">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary">
                  Create account
                </Link>
              </div>
            )}
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden">
            <form onSubmit={submitSearch} className="relative mb-3">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search products..."
                className="input-field pl-10"
              />
            </form>
            <div className="grid gap-1">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/shop" className={navLinkClass}>
                Shop
              </NavLink>
              {user && (
                <>
                  <NavLink to="/orders" className={navLinkClass}>
                    My orders
                  </NavLink>
                  <NavLink to="/profile" className={navLinkClass}>
                    Profile
                  </NavLink>
                </>
              )}
              {user?.role === 'admin' && (
                <NavLink to="/admin" className={navLinkClass}>
                  Admin dashboard
                </NavLink>
              )}
              {!user && (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Link to="/login" className="btn-secondary">
                    Sign in
                  </Link>
                  <Link to="/register" className="btn-primary">
                    Register
                  </Link>
                </div>
              )}
              {user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <LogOut size={16} /> Log out
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
