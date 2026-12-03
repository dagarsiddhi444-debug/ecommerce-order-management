import { useEffect, useState } from 'react';
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryApi } from '../../api/index.js';
import Modal from '../../components/Modal.jsx';
import { PageLoader } from '../../components/Loader.jsx';

const emptyForm = { name: '', description: '' };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadCategories = async () => {
    const { data } = await categoryApi.list();
    setCategories(data.categories);
  };

  useEffect(() => {
    let active = true;
    categoryApi
      .list()
      .then(({ data }) => {
        if (active) setCategories(data.categories);
      })
      .catch(() => {
        if (active) toast.error('Could not load categories.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({
      name: category.name,
      description: category.description || '',
    });
    setModalOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await categoryApi.update(editing._id, form);
        toast.success('Category updated.');
      } else {
        await categoryApi.create(form);
        toast.success('Category created.');
      }
      await loadCategories();
      setModalOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save category.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (category) => {
    if (
      !window.confirm(
        `Delete “${category.name}”? Categories with products cannot be deleted.`
      )
    ) {
      return;
    }
    try {
      await categoryApi.remove(category._id);
      await loadCategories();
      toast.success('Category deleted.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete category.');
    }
  };

  if (loading) return <PageLoader label="Loading categories..." />;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
            Catalog
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold">Categories</h1>
          <p className="mt-1 text-sm text-slate-500">
            Organise products into clear, browsable groups.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus size={16} /> Add category
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <article key={category._id} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Tags size={19} />
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(category)}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-brand-50 hover:text-brand-700"
                  aria-label={`Edit ${category.name}`}
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => remove(category)}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  aria-label={`Delete ${category.name}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <h2 className="mt-3 text-base font-semibold">{category.name}</h2>
            <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">
              {category.description || 'No description added.'}
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400">
              <span className="font-mono">/{category.slug}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                {category.productCount} product
                {category.productCount === 1 ? '' : 's'}
              </span>
            </div>
          </article>
        ))}
        {categories.length === 0 && (
          <div className="card p-8 text-center text-sm text-slate-500 sm:col-span-2 xl:col-span-3">
            No categories yet. Add your first category to start building the
            catalog.
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit category' : 'Add category'}
      >
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label" htmlFor="category-name">
              Category name
            </label>
            <input
              id="category-name"
              required
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              className="input-field"
              placeholder="e.g. Home & Living"
            />
          </div>
          <div>
            <label className="label" htmlFor="category-description">
              Description
            </label>
            <textarea
              id="category-description"
              rows={3}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              className="input-field resize-none"
              placeholder="A short description for the category page"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-ghost"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Save changes' : 'Create category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
