import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Cpu,
  Dumbbell,
  Footprints,
  Gem,
  Heart,
  RotateCcw,
  ShieldCheck,
  Shirt,
  Sofa,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryApi, productApi } from '../api/index.js';
import ProductCard from '../components/ProductCard.jsx';
import { ProductGridSkeleton } from '../components/Loader.jsx';

const categoryIcons = {
  electronics: Cpu,
  fashion: Shirt,
  footwear: Footprints,
  accessories: Gem,
  'home-living': Sofa,
  fitness: Dumbbell,
};

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      categoryApi.list(),
      productApi.list({ featured: true, limit: 8 }),
    ])
      .then(([categoriesResponse, productsResponse]) => {
        if (!active) return;
        setCategories(categoriesResponse.data.categories);
        setFeatured(productsResponse.data.products);
      })
      .catch(() => {
        if (active) toast.error('Could not load the storefront.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <section className="relative overflow-hidden bg-[#eef7f4]">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-200/50 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-amber-100/70 blur-3xl" />

        <div className="container-page relative grid gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-brand-800 ring-1 ring-brand-100">
              <Sparkles size={14} /> New season, considered essentials
            </span>
            <h1 className="mt-5 max-w-xl font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Everyday essentials, thoughtfully picked.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
              From tech that keeps up to pieces that feel like you. Shop a
              curated collection with fast checkout, transparent order tracking
              and reviews from real customers.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/shop" className="btn-primary px-7 py-3">
                Shop the collection <ArrowRight size={17} />
              </Link>
              <Link to="/shop?featured=true" className="btn-secondary px-7 py-3">
                See featured picks
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <Star size={16} className="fill-amber-400 text-amber-400" />
                4.7 average from verified reviews
              </span>
              <span className="flex items-center gap-2">
                <BadgeCheck size={16} className="text-brand-700" />
                Admin-approved reviews
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="overflow-hidden rounded-[2rem] shadow-soft">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80"
                alt="A calm, modern store interior"
                className="h-[340px] w-full object-cover sm:h-[460px]"
              />
            </div>
            <div className="absolute -bottom-5 left-4 rounded-2xl border border-white/60 bg-white/95 p-4 shadow-soft backdrop-blur sm:left-8">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <Truck size={20} />
                </span>
                <div>
                  <p className="text-sm font-semibold">Free delivery over ₹999</p>
                  <p className="text-xs text-slate-500">
                    Simple, tracked and reliable
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-100 bg-white">
        <div className="container-page grid grid-cols-2 gap-6 py-7 sm:grid-cols-4">
          {[
            { icon: Truck, title: 'Free shipping', text: 'On orders over ₹999' },
            { icon: ShieldCheck, title: 'Demo checkout', text: 'No real payments' },
            { icon: RotateCcw, title: 'Easy returns', text: '7-day return window' },
            { icon: Heart, title: 'Made for you', text: 'Wishlist & saved details' },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <item.icon size={20} className="mt-0.5 shrink-0 text-brand-700" />
              <div>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-slate-500">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-eyebrow">Browse by category</p>
            <h2 className="section-title mt-2">Find your next favourite</h2>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-brand-700 hover:text-brand-800"
          >
            View all products →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => {
            const Icon = categoryIcons[category.slug] || Sparkles;
            return (
              <Link
                key={category._id}
                to={`/shop?category=${category.slug}`}
                className="group card flex flex-col items-center p-5 text-center transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                  <Icon size={22} />
                </span>
                <h3 className="mt-3 text-sm font-semibold">{category.name}</h3>
                <p className="text-xs text-slate-400">
                  {category.productCount} product
                  {category.productCount === 1 ? '' : 's'}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-eyebrow">Featured picks</p>
              <h2 className="section-title mt-2">Small upgrades, big difference</h2>
            </div>
            <Link
              to="/shop?featured=true"
              className="btn-secondary hidden sm:inline-flex"
            >
              Shop featured
            </Link>
          </div>

          <div className="mt-8">
            {loading ? (
              <ProductGridSkeleton count={6} />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {featured.slice(0, 8).map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-12 text-white sm:px-12 lg:flex lg:items-center lg:justify-between">
          <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="relative max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-300">
              Real reviews, real purchases
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">
              Buy with a little more confidence.
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/70 sm:text-base">
              Every review is tied to a customer account, checked for verified
              purchases and approved by the store admin before it goes live.
            </p>
          </div>
          <div className="relative mt-7 flex gap-4 lg:mt-0">
            <div className="rounded-2xl bg-white/10 p-4 text-center ring-1 ring-white/10">
              <p className="text-3xl font-bold">4.7</p>
              <p className="text-xs text-white/60">Average rating</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 text-center ring-1 ring-white/10">
              <p className="text-3xl font-bold">100%</p>
              <p className="text-xs text-white/60">Moderated reviews</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pb-8">
        <div className="card grid gap-6 p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="section-eyebrow">Stay in the loop</p>
            <h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
              Fresh finds, occasional updates.
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Join the demo newsletter for new arrivals and offers. This form is
              for display only in the capstone project.
            </p>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              toast.success('Thanks! This is a demo newsletter form.');
              event.currentTarget.reset();
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="email"
              required
              placeholder="you@example.com"
              className="input-field"
            />
            <button type="submit" className="btn-primary shrink-0">
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
