export default function StatCard({ title, value, hint }) {
  return (
    <div className="rounded-2xl bg-white shadow-soft p-5 border border-slate-100">
      <div className="text-sm text-slate-500">{title}</div>
      <div className="mt-2 text-2xl font-semibold text-slate-900">{value}</div>
      {hint ? <div className="mt-1 text-xs text-slate-400">{hint}</div> : null}
    </div>
  );
}
