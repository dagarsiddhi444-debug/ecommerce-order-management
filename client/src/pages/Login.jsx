import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={from?.pathname || '/'} replace />;
  }

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back to ShopNest.');
      navigate(from?.pathname || '/', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setForm({ email: 'demo@shopnest.com', password: 'Demo@123' });
    toast.success('Demo customer details filled in.');
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to view your cart, wishlist, orders and reviews."
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="email">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({ ...current, email: event.target.value }))
            }
            className="input-field"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
              className="input-field pr-11"
              placeholder="Your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((show) => !show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full py-3"
        >
          <LogIn size={17} />
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <button
        type="button"
        onClick={fillDemo}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-brand-200 bg-brand-50/50 px-4 py-2.5 text-xs font-semibold text-brand-800 transition hover:bg-brand-50"
      >
        <Sparkles size={14} /> Use demo customer account
      </button>

      <p className="mt-6 text-center text-sm text-slate-500">
        New to ShopNest?{' '}
        <Link to="/register" className="font-semibold text-brand-700">
          Create an account
        </Link>
      </p>

      <div className="mt-6 rounded-xl bg-slate-50 p-3 text-center text-[11px] leading-5 text-slate-500">
        Demo customer: <strong>demo@shopnest.com</strong> /{' '}
        <strong>Demo@123</strong>
        <br />
        Admin: <strong>admin@shopnest.com</strong> /{' '}
        <strong>Admin@123</strong>
      </div>
    </AuthLayout>
  );
}
