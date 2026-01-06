import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";
import Loader from "../components/Loader.jsx";
import { Star } from "lucide-react";

function formatRating(n) {
  const v = Number(n || 0);
  return v.toFixed(2);
}

export default function StudentDashboard() {
  const [lecturers, setLecturers] = useState([]);
  const [mine, setMine] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const [a, b] = await Promise.all([
      api.get("/public/lecturers"),
      api.get("/evaluations/me"),
    ]);
    setLecturers(a.data || []);
    setMine(b.data || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const mineKey = useMemo(() => {
    const s = new Set();
    for (const m of mine) s.add(`${m.lecturer_id}:${m.course_id}`);
    return s;
  }, [mine]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard Mahasiswa</h1>
          <p className="text-slate-500 mt-1">Pilih dosen, isi rating berdasarkan pertanyaan, dan beri saran/komentar.</p>
        </div>
        <button onClick={load} className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50">
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="mt-8"><Loader /></div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {lecturers.map((d) => (
              <div key={d.id} className="rounded-2xl bg-white shadow-soft border border-slate-100 overflow-hidden">
                <div className="p-5">
                  <div className="flex items-center gap-4">
                    <img
                      src={d.photo_url || "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=200"}
                      alt={d.name}
                      className="h-14 w-14 rounded-2xl object-cover border border-slate-100"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 truncate">{d.name}</div>
                      <div className="text-sm text-slate-500 truncate">{d.department || "—"}</div>
                      <div className="mt-1 flex items-center gap-1 text-sm text-slate-700">
                        <Star size={16} className="text-amber-400 fill-amber-400" />
                        <span className="font-medium">{formatRating(d.avg_rating)}</span>
                        <span className="text-slate-400">({d.total_evaluations} penilaian)</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="text-xs font-medium text-slate-500">Mata kuliah yang diajar</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(d.courses || []).slice(0, 6).map((c) => (
                        <span key={c.id} className="text-xs px-2 py-1 rounded-xl bg-slate-50 border border-slate-100 text-slate-700">
                          {c.code} • {c.name}
                        </span>
                      ))}
                      {(d.courses || []).length > 6 ? (
                        <span className="text-xs px-2 py-1 rounded-xl bg-slate-50 border border-slate-100 text-slate-500">
                          +{(d.courses || []).length - 6} lagi
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500">Wajib login untuk memberi rating ✓</div>
                  <Link to={`/rate/${d.id}`} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm hover:opacity-95">
                    Beri Penilaian
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <h2 className="text-lg font-semibold text-slate-900">Riwayat Penilaian Saya</h2>
            <div className="mt-3 rounded-2xl bg-white shadow-soft border border-slate-100 overflow-hidden">
              {mine.length === 0 ? (
                <div className="p-5 text-slate-600">Belum ada penilaian.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {mine.map((m) => (
                    <div key={m.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <div className="font-medium text-slate-900">{m.lecturer_name} — {m.course_name}</div>
                        <div className="text-sm text-slate-500">{new Date(m.submitted_at).toLocaleString("id-ID")}</div>
                        {m.comment ? <div className="mt-2 text-sm text-slate-700">“{m.comment}”</div> : null}
                      </div>
                      <div className="text-sm text-slate-700 flex items-center gap-2">
                        <Star size={16} className="text-amber-400 fill-amber-400" />
                        <span className="font-semibold">{Number(m.avg_rating).toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
