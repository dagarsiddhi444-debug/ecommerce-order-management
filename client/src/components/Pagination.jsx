import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;

  const visible = [];
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  for (let number = start; number <= end; number += 1) visible.push(number);

  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5">
      <button
        type="button"
        className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-brand-300 hover:text-brand-700 disabled:opacity-40"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={17} />
      </button>

      {visible.map((number) => (
        <button
          key={number}
          type="button"
          onClick={() => onChange(number)}
          className={`grid h-9 min-w-9 place-items-center rounded-full px-2 text-sm font-semibold transition ${
            number === page
              ? 'bg-brand-700 text-white'
              : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700'
          }`}
        >
          {number}
        </button>
      ))}

      <button
        type="button"
        className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-brand-300 hover:text-brand-700 disabled:opacity-40"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        aria-label="Next page"
      >
        <ChevronRight size={17} />
      </button>
    </nav>
  );
}
