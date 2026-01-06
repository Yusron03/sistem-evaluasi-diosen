import { Star } from "lucide-react";

export default function RatingStars({ value, onChange, size = 20 }) {
  return (
    <div className="flex items-center gap-1">
      {[1,2,3,4,5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className="p-1 rounded-lg hover:bg-slate-100"
          aria-label={`rating ${n}`}
        >
          <Star
            size={size}
            className={n <= value ? "fill-amber-400 text-amber-400" : "text-slate-300"}
          />
        </button>
      ))}
      <span className="ml-2 text-sm text-slate-600">{value || 0}/5</span>
    </div>
  );
}
