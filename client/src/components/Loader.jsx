import { Loader2 } from 'lucide-react';

export function Spinner({ size = 22, className = '' }) {
  return (
    <Loader2
      size={size}
      className={`animate-spin text-brand-700 ${className}`}
    />
  );
}

export function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="grid min-h-[45vh] place-items-center">
      <div className="flex flex-col items-center gap-3 text-sm text-slate-500">
        <Spinner size={30} />
        {label}
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="card overflow-hidden">
          <div className="skeleton aspect-[4/3] rounded-none" />
          <div className="space-y-3 p-4">
            <div className="skeleton h-3 w-20" />
            <div className="skeleton h-4 w-3/4" />
            <div className="skeleton h-4 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}
