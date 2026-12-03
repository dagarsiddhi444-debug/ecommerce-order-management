import { statusTone } from '../utils/format.js';

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset ${
        statusTone[status] || 'bg-slate-50 text-slate-600 ring-slate-200'
      }`}
    >
      {status}
    </span>
  );
}
