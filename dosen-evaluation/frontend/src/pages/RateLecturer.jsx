import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios.js";
import Loader from "../components/Loader.jsx";
import RatingStars from "../components/RatingStars.jsx";

export default function RateLecturer() {
  const { id } = useParams();
  const nav = useNavigate();
  const lecturerId = Number(id);

  const [lecturer, setLecturer] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [ratings, setRatings] = useState({});
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  async function load() {
    setLoading(true);
    const [a, b] = await Promise.all([
      api.get("/public/lecturers"),
      api.get("/public/questions"),
    ]);
    const found = (a.data || []).find(x => x.id === lecturerId);
    setLecturer(found || null);
    setQuestions(b.data || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  const grouped = useMemo(() => {
    const map = {};
    for (const q of questions) {
      map[q.category] = map[q.category] || [];
      map[q.category].push(q);
    }
    return map;
  }, [questions]);

  function setRating(qid, val) {
    setRatings(prev => ({ ...prev, [qid]: val }));
  }

  async function submit() {
    setErr("");
    if (!courseId) return setErr("Pilih mata kuliah terlebih dahulu.");
    const answers = questions.map(q => ({ question_id: q.id, rating: ratings[q.id] || 0 }));
    if (answers.some(a => a.rating < 1 || a.rating > 5)) {
      return setErr("Semua pertanyaan wajib diisi rating 1-5.");
    }

    setSaving(true);
    try {
      await api.post("/evaluations", {
        lecturer_id: lecturerId,
        course_id: Number(courseId),
        comment,
        answers,
      });
      nav("/dashboard");
    } catch (e) {
      setErr(e?.response?.data?.message || "Gagal mengirim penilaian.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="mx-auto max-w-4xl px-4 py-8"><Loader /></div>;
  if (!lecturer) return <div className="mx-auto max-w-4xl px-4 py-8 text-slate-700">Dosen tidak ditemukan.</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="rounded-3xl bg-white shadow-soft border border-slate-100 p-6">
        <div className="flex items-center gap-4">
          <img
            src={lecturer.photo_url || "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=200"}
            className="h-16 w-16 rounded-2xl object-cover border border-slate-100"
          />
          <div className="min-w-0">
            <div className="text-xl font-semibold text-slate-900">{lecturer.name}</div>
            <div className="text-sm text-slate-500">{lecturer.department || "—"}</div>
          </div>
        </div>

        <div className="mt-5">
          <label className="text-sm text-slate-600">Pilih Mata Kuliah</label>
          <select
            value={courseId}
            onChange={(e)=>setCourseId(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-slate-900/10"
          >
            <option value="">-- pilih --</option>
            {(lecturer.courses || []).map((c) => (
              <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
            ))}
          </select>
        </div>

        {err ? <div className="mt-4 rounded-2xl bg-rose-50 text-rose-700 border border-rose-100 px-4 py-3 text-sm">{err}</div> : null}

        <div className="mt-6 space-y-6">
          {Object.entries(grouped).map(([cat, qs]) => (
            <div key={cat} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
              <div className="text-sm font-semibold text-slate-900">{cat}</div>
              <div className="mt-3 space-y-4">
                {qs.map((q) => (
                  <div key={q.id} className="rounded-2xl bg-white border border-slate-100 p-4">
                    <div className="text-slate-900">{q.text}</div>
                    <div className="mt-2">
                      <RatingStars value={ratings[q.id] || 0} onChange={(val)=>setRating(q.id, val)} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <label className="text-sm text-slate-600">Komentar / Saran (opsional)</label>
          <textarea
            value={comment}
            onChange={(e)=>setComment(e.target.value)}
            className="mt-1 w-full min-h-[120px] rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-900/10"
            placeholder="Tulis saran/komentar untuk dosen..."
            maxLength={1000}
          />
          <div className="mt-1 text-xs text-slate-400">{comment.length}/1000</div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button onClick={()=>nav(-1)} className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50">
            Batal
          </button>
          <button disabled={saving} onClick={submit} className="px-5 py-2 rounded-xl bg-slate-900 text-white hover:opacity-95 disabled:opacity-60">
            {saving ? "Mengirim..." : "Kirim Penilaian"}
          </button>
        </div>
      </div>
    </div>
  );
}
