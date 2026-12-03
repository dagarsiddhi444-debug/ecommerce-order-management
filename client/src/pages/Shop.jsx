import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, PackageSearch, SlidersHorizontal, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryApi, productApi } from '../api/index.js';
import ProductCard from '../components/ProductCard.jsx';
import Pagination from '../components/Pagination.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { ProductGridSkeleton } from '../components/Loader.jsx';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = params.get('search') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || 'newest';
  const page = Number(params.get('page') || 1);
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const featured = params.get('featured') || '';

  const [searchInput, setSearchInput] = useState(search);
  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);

  useEffect(() => {
    categoryApi
      .list()
      .then(({ data }) => setCategories(data.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setSearchInput(search);
    setMinInput(minPrice);
    setMaxInput(maxPrice);
  }, [search, minPrice, maxPrice]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const query = Object.fromEntries(params.entries());
    productApi
      .list(query)
      .then(({ data }) => {
        if (!active) return;
        setProducts(data.products);
        setMeta({ page: data.page, pages: data.pages, total: data.total });
      })
      .catch(() => {
        if (active) toast.error('Could not load products.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === '' || value === null || value === undefined) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const clearFilters = () => {
    setParams(new URLSearchParams());
    setSearchInput('');
    setMinInput('');
    setMaxInput('');
  };

  const applyPrice = (event) => {
    event.preventDefault();
    const next = new URLSearchParams(params);
    if (minInput) next.set('minPrice', minInput);
    else next.delete('minPrice');
    if (maxInput) next.set('maxPrice', maxInput);
    else next.delete('maxPrice');
    next.delete('page');
    setParams(next);
  };

  const hasFilters =
    search || category || minPrice || maxPrice || featured || sort !== 'newest';

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-eyebrow">ShopNest collection</p>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
            {search ? `Results for “${search}”` : 'Shop all products'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {loading
              ? 'Finding the good stuff...'
              : `${meta.total} product${meta.total === 1 ? '' : 's'} found`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            className="btn-secondary lg:hidden"
          >
            <Filter size={16} /> Filters
          </button>
          <label className="flex items-center gap-2 text-sm text-slate-500">
            <SlidersHorizontal size={15} />
            <select
              value={sort}
              onChange={(event) => updateParam('sort', event.target.value)}
              className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-brand-400"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Top rated</option>
              <option value="name">Name: A to Z</option>
            </select>
          </label>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside
          className={`${filtersOpen ? 'block' : 'hidden'} h-fit lg:block`}
        >
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wide">
                Filters
              </h2>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex items-center gap-1 text-xs font-semibold text-rose-500 hover:text-rose-600"
                >
                  <X size={13} /> Clear
                </button>
              )}
            </div>

            <div className="mt-5">
              <p className="label">Search</p>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  updateParam('search', searchInput.trim());
                }}
                className="flex gap-2"
              >
                <input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search products"
                  className="input-field py-2 text-xs"
                />
              </form>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-5">
              <p className="label">Category</p>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => updateParam('category', '')}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition ${
                    !category
                      ? 'bg-brand-50 font-semibold text-brand-800'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  All products
                </button>
                {categories.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => updateParam('category', item.slug)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition ${
                      category === item.slug
                        ? 'bg-brand-50 font-semibold text-brand-800'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.name}</span>
                    <span className="text-xs text-slate-400">
                      {item.productCount}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-5">
              <p className="label">Price range</p>
              <form onSubmit={applyPrice} className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    value={minInput}
                    onChange={(event) => setMinInput(event.target.value)}
                    placeholder="Min"
                    className="input-field px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    min="0"
                    value={maxInput}
                    onChange={(event) => setMaxInput(event.target.value)}
                    placeholder="Max"
                    className="input-field px-3 py-2 text-xs"
                  />
                </div>
                <button type="submit" className="btn-secondary w-full py-2 text-xs">
                  Apply price
                </button>
              </form>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-5">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={featured === 'true'}
                  onChange={(event) =>
                    updateParam('featured', event.target.checked ? 'true' : '')
                  }
                  className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
                />
                Featured only
              </label>
            </div>
          </div>
        </aside>

        <div>
          {hasFilters && (
            <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
              {search && (
                <FilterChip
                  label={`Search: ${search}`}
                  onRemove={() => updateParam('search', '')}
                />
              )}
              {category && (
                <FilterChip
                  label={
                    categories.find((item) => item.slug === category)?.name ||
                    category
                  }
                  onRemove={() => updateParam('category', '')}
                />
              )}
              {(minPrice || maxPrice) && (
                <FilterChip
                  label={`₹${minPrice || '0'} – ₹${maxPrice || '∞'}`}
                  onRemove={() => {
                    const next = new URLSearchParams(params);
                    next.delete('minPrice');
                    next.delete('maxPrice');
                    setParams(next);
                  }}
                />
              )}
              {featured === 'true' && (
                <FilterChip
                  label="Featured"
                  onRemove={() => updateParam('featured', '')}
                />
              )}
            </div>
          )}

          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : products.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No products found"
              description="Try a different search term, category or price range."
              action={
                <button type="button" onClick={clearFilters} className="btn-primary">
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
              <Pagination
                page={meta.page}
                pages={meta.pages}
                onChange={(nextPage) => updateParam('page', String(nextPage))}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600">
      {label}
      <button
        type="button"
        onClick={onRemove}
        className="rounded-full p-0.5 hover:bg-slate-200"
        aria-label={`Remove ${label} filter`}
      >
        <X size={12} />
      </button>
    </span>
  );
}
