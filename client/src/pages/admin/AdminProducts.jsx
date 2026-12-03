import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryApi, productApi } from '../../api/index.js';
import Modal from '../../components/Modal.jsx';
import { PageLoader } from '../../components/Loader.jsx';
import { formatCurrency } from '../../utils/format.js';

const emptyForm = {
  name: '',
  brand: '',
  description: '',
  price: '',
  compareAtPrice: '',
  category: '',
  stock: '',
  images: '',
  featured: false,
  isActive: true,
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadProducts = async () => {
    const { data } = await productApi.adminList();
    setProducts(data.products);
  };

  useEffect(() => {
    let active = true;
    Promise.all([productApi.adminList(), categoryApi.list()])
      .then(([productResponse, categoryResponse]) => {
        if (!active) return;
        setProducts(productResponse.data.products);
        setCategories(categoryResponse.data.categories);
      })
      .catch(() => {
        if (active) toast.error('Could not load catalog data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return products;
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(term) ||
        product.brand?.toLowerCase().includes(term) ||
        product.category?.name?.toLowerCase().includes(term)
    );
  }, [products, search]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, category: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      name: product.name,
      brand: product.brand || '',
      description: product.description,
      price: product.price,
      compareAtPrice: product.compareAtPrice ?? '',
      category: product.category?._id || '',
      stock: product.stock,
      images: (product.images || []).join('\n'),
      featured: Boolean(product.featured),
      isActive: product.isActive !== false,
    });
    setModalOpen(true);
  };

  const update = (field) => (event) => {
    const value =
      event.target.type === 'checkbox'
        ? event.target.checked
        : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.category) {
      toast.error('Choose a category first.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        brand: form.brand,
        description: form.description,
        price: Number(form.price),
        compareAtPrice:
          form.compareAtPrice === '' ? null : Number(form.compareAtPrice),
        category: form.category,
        stock: Number(form.stock),
        images: form.images,
        featured: form.featured,
        isActive: form.isActive,
      };

      if (editing) {
        await productApi.update(editing._id, payload);
        toast.success('Product updated.');
      } else {
        await productApi.create(payload);
        toast.success('Product created.');
      }
      await loadProducts();
      setModalOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (product) => {
    if (
      !window.confirm(
        `Delete “${product.name}”? Reviews, cart items and wishlist entries for it will also be removed.`
      )
    ) {
      return;
    }
    try {
      await productApi.remove(product._id);
      await loadProducts();
      toast.success('Product deleted.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete product.');
    }
  };

  if (loading) return <PageLoader label="Loading products..." />;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
            Catalog
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold">Products</h1>
          <p className="mt-1 text-sm text-slate-500">
            {products.length} product{products.length === 1 ? '' : 's'} in the
            catalog
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus size={16} /> Add product
        </button>
      </div>

      {categories.length === 0 && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" />
          <p>
            You need at least one category before adding products.{' '}
            <Link to="/admin/categories" className="font-semibold underline">
              Create a category
            </Link>
            .
          </p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products, brands or categories"
            className="input-field pl-10"
          />
        </div>
        <p className="text-xs text-slate-500">
          Showing {filtered.length} of {products.length}
        </p>
      </div>

      <div className="table-wrap mt-4">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Flags</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr key={product._id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      <img
                        src={product.images?.[0]}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-1 font-semibold">{product.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {product.brand || 'No brand'}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="text-slate-500">
                  {product.category?.name || '—'}
                </td>
                <td>
                  <p className="font-semibold">{formatCurrency(product.price)}</p>
                  {product.compareAtPrice > product.price && (
                    <p className="text-[11px] text-slate-400 line-through">
                      {formatCurrency(product.compareAtPrice)}
                    </p>
                  )}
                </td>
                <td>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      product.stock === 0
                        ? 'bg-rose-50 text-rose-700'
                        : product.stock <= 5
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {product.stock}
                  </span>
                </td>
                <td>
                  <div className="flex flex-wrap gap-1">
                    {product.featured && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                        <Star size={10} fill="currentColor" /> Featured
                      </span>
                    )}
                    {product.ratingCount > 0 && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                        {product.ratingAverage}★ ({product.ratingCount})
                      </span>
                    )}
                  </div>
                </td>
                <td>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      product.isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {product.isActive ? 'Active' : 'Hidden'}
                  </span>
                </td>
                <td>
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(product)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-brand-50 hover:text-brand-700"
                      aria-label={`Edit ${product.name}`}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(product)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${product.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-500">
                  No products match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit product' : 'Add product'}
        wide
      >
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="product-name">
              Product name
            </label>
            <input
              id="product-name"
              required
              value={form.name}
              onChange={update('name')}
              className="input-field"
              placeholder="e.g. Aurora Wireless Headphones"
            />
          </div>

          <div>
            <label className="label" htmlFor="product-brand">
              Brand
            </label>
            <input
              id="product-brand"
              value={form.brand}
              onChange={update('brand')}
              className="input-field"
              placeholder="Optional"
            />
          </div>

          <div>
            <label className="label" htmlFor="product-category">
              Category
            </label>
            <select
              id="product-category"
              required
              value={form.category}
              onChange={update('category')}
              className="input-field"
            >
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="product-price">
              Price (₹)
            </label>
            <input
              id="product-price"
              type="number"
              min="0"
              step="1"
              required
              value={form.price}
              onChange={update('price')}
              className="input-field"
            />
          </div>

          <div>
            <label className="label" htmlFor="product-compare">
              Compare-at price (₹)
            </label>
            <input
              id="product-compare"
              type="number"
              min="0"
              step="1"
              value={form.compareAtPrice}
              onChange={update('compareAtPrice')}
              className="input-field"
              placeholder="Optional"
            />
          </div>

          <div>
            <label className="label" htmlFor="product-stock">
              Stock
            </label>
            <input
              id="product-stock"
              type="number"
              min="0"
              step="1"
              required
              value={form.stock}
              onChange={update('stock')}
              className="input-field"
            />
          </div>

          <div className="flex items-end gap-5 pb-1">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={update('featured')}
                className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
              />
              Featured
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={update('isActive')}
                className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
              />
              Visible
            </label>
          </div>

          <div className="sm:col-span-2">
            <label className="label" htmlFor="product-description">
              Description
            </label>
            <textarea
              id="product-description"
              required
              rows={3}
              value={form.description}
              onChange={update('description')}
              className="input-field resize-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="label" htmlFor="product-images">
              Image URLs
            </label>
            <textarea
              id="product-images"
              rows={3}
              value={form.images}
              onChange={update('images')}
              className="input-field resize-none font-mono text-xs"
              placeholder="One image URL per line"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Paste publicly accessible image URLs, one per line. The first image
              is used as the main image.
            </p>
          </div>

          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-ghost"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
