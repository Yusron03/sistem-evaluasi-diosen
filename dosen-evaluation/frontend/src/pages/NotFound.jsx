import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="rounded-3xl bg-white shadow-soft border border-slate-100 p-7 text-center">
        <div className="text-2xl font-semibold text-slate-900">404</div>
        <div className="text-slate-500 mt-1">Halaman tidak ditemukan.</div>
        <Link to="/dashboard" className="inline-block mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white">Kembali</Link>
      </div>
    </div>
  );
}
