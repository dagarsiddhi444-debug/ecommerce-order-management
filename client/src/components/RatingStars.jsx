import { Star } from 'lucide-react';

export default function RatingStars({
  rating = 0,
  count = 0,
  size = 14,
  compact = false,
}) {
  const rounded = Math.round(Number(rating) || 0);

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            className={
              star <= rounded
                ? 'fill-amber-400 text-amber-400'
                : 'fill-slate-200 text-slate-200'
            }
          />
        ))}
      </div>
      {!compact && (
        <span className="text-xs text-slate-500">
          {Number(rating || 0).toFixed(1)}
          {count > 0 && ` (${count})`}
        </span>
      )}
      {compact && count > 0 && (
        <span className="text-[11px] text-slate-400">{count}</span>
      )}
    </div>
  );
}
