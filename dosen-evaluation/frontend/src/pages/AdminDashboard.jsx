import { useEffect, useState } from "react";
import api from "../api/axios.js";
import Loader from "../components/Loader.jsx";
import StatCard from "../components/StatCard.jsx";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend,
} from "chart.js";
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await api.get("/admin/overview");
    setData(res.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-8"><Loader /></div>;
  const totals = data?.totals || {};
  const top = data?.top_lecturers || [];

  const chartData = {
    labels: top.map(t => t.name),
    datasets: [
      { label: "Rata-rata Rating", data: top.map(t => Number(t.avg_rating.toFixed(2))) }
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard Admin</h1>
          <p className="text-slate-500 mt-1">Pantau statistik evaluasi dosen dan kelola data.</p>
        </div>
        <button onClick={load} className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50">
          Refresh
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Dosen" value={totals.lecturers ?? 0} />
        <StatCard title="Total Mata Kuliah" value={totals.courses ?? 0} />
        <StatCard title="Total Penilaian" value={totals.evaluations ?? 0} />
        <StatCard title="Rata-rata Rating" value={Number(totals.avg_rating ?? 0).toFixed(2)} hint="Skala 1-5" />
      </div>

      <div className="mt-6 rounded-3xl bg-white shadow-soft border border-slate-100 p-6">
        <div className="text-lg font-semibold text-slate-900">Top Dosen (berdasarkan rata-rata rating)</div>
        <div className="mt-4">
          <Bar data={chartData} options={{
            responsive: true,
            plugins: { legend: { position: "top" } },
            scales: { y: { min: 0, max: 5 } }
          }} />
        </div>
      </div>

      <div className="mt-6 rounded-3xl bg-white shadow-soft border border-slate-100 p-6">
        <div className="text-lg font-semibold text-slate-900">Komentar Terbaru (Preview)</div>
        <div className="mt-3">
          <AdminCommentsPreview />
        </div>
      </div>
    </div>
  );
}

function AdminCommentsPreview() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const res = await api.get("/admin/evaluations");
      setRows((res.data || []).filter(r => r.comment).slice(0, 8));
      setLoading(false);
    })();
  }, []);

  if (loading) return <Loader label="Mengambil komentar..." />;

  if (!rows.length) return <div className="text-slate-600">Belum ada komentar.</div>;

  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <div key={r.id} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
          <div className="text-sm text-slate-500">{r.lecturer_name} • {r.course_name} • {new Date(r.submitted_at).toLocaleString("id-ID")}</div>
          <div className="mt-1 text-slate-900">“{r.comment}”</div>
          <div className="mt-1 text-sm text-slate-600">— {r.student_name}</div>
        </div>
      ))}
    </div>
  );
}
