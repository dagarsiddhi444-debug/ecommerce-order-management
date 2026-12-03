import { Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Sparkles, Truck } from 'lucide-react';

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-[#fbfaf7] lg:grid lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

        <Link to="/" className="relative flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white">
            <ShoppingBag size={20} />
          </span>
          <span className="font-display text-2xl font-semibold">ShopNest</span>
        </Link>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-brand-200 ring-1 ring-white/10">
            <Sparkles size={14} /> Everyday essentials
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-tight">
            A calmer way to shop the things you actually use.
          </h1>
          <p className="mt-4 text-sm leading-7 text-white/65">
            Browse thoughtfully picked products, save favourites, track every
            order and share reviews after your purchase.
          </p>
          <div className="mt-8 flex items-center gap-3 rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-600">
              <Truck size={19} />
            </span>
            <div>
              <p className="text-sm font-semibold">Free delivery over ₹999</p>
              <p className="text-xs text-white/55">
                Tracked orders from checkout to doorstep
              </p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-white/40">
          Full Stack Web Development capstone project
        </p>
      </div>

      <div className="flex min-h-screen flex-col px-5 py-8 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-700"
          >
            <ArrowLeft size={16} /> Back to store
          </Link>
          <span className="text-xs text-slate-400 lg:hidden">ShopNest</span>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <div className="mb-7">
            <h2 className="font-display text-3xl font-semibold tracking-tight">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
