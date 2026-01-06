import { useEffect, useState } from "react";
import api from "../api/axios.js";
import Loader from "../components/Loader.jsx";

const emptyForm = { category: "Umum", text: "", is_active: true, sort_order: 0 };

export default function AdminQuestions() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const res = await api.get("/admin/questions");
    setRows(res.data || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditId(null);
    setForm(emptyForm);
    setErr("");
    setOpen(true);
  }
  function openEdit(r) {
    setEditId(r.id);
    setForm({ category: r.category || "Umum", text: r.text || "", is_active: !!r.is_active, sort_order: r.sort_order ?? 0 });
    setErr("");
    setOpen(true);
  }

  async function save() {
    setErr("");
    setSaving(true);
    try {
      const payload = { ...form, sort_order: Number(form.sort_order || 0), is_active: !!form.is_active };
      if (editId) await api.put(`/admin/questions/${editId}`, payload);
      else await api.post(`/admin/questions`, payload);
      setOpen(false);
      await load();
    } catch (e) {
      setErr(e?.response?.data?.message || "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    if (!confirm("Hapus pertanyaan ini?")) return;
    await api.delete(`/admin/questions/${id}`);
    await load();
  }

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-8"><Loader /></div>;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Kelola Pertanyaan Rating</h1>
          <p className="text-slate-500 mt-1">Atur daftar pertanyaan yang diisi mahasiswa (skala 1-5).</p>
        </div>
        <button onClick={openCreate} className="px-4 py-2 rounded-xl bg-slate-900 text-white hover:opacity-95">
          + Tambah Pertanyaan
        </button>
      </div>

      <div className="mt-6 rounded-3xl bg-white shadow-soft border border-slate-100 overflow-hidden">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="text-left px-4 py-3">Urut</th>
                <th className="text-left px-4 py-3">Kategori</th>
                <th className="text-left px-4 py-3">Pertanyaan</th>
                <th className="text-left px-4 py-3">Aktif</th>
                <th className="text-right px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/40">
                  <td className="px-4 py-3 text-slate-700">{r.sort_order}</td>
                  <td className="px-4 py-3 text-slate-700">{r.category}</td>
                  <td className="px-4 py-3 text-slate-900">{r.text}</td>
                  <td className="px-4 py-3">
                    <span className={"text-xs px-2 py-1 rounded-xl border " + (r.is_active ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-slate-50 border-slate-100 text-slate-600")}>
                      {r.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button onClick={()=>openEdit(r)} className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50">Edit</button>
                      <button onClick={()=>remove(r.id)} className="px-3 py-2 rounded-xl bg-rose-600 text-white hover:opacity-95">Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!rows.length ? (
                <tr><td colSpan="5" className="px-4 py-6 text-slate-600">Belum ada data.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-40 bg-black/30 flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white border border-slate-100 shadow-soft p-6">
            <div className="text-lg font-semibold text-slate-900">{editId ? "Edit Pertanyaan" : "Tambah Pertanyaan"}</div>
            {err ? <div className="mt-3 rounded-2xl bg-rose-50 text-rose-700 border border-rose-100 px-4 py-3 text-sm">{err}</div> : null}

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Kategori" value={form.category} onChange={(v)=>setForm({...form, category:v})} />
              <Field label="Urutan (sort)" value={String(form.sort_order)} onChange={(v)=>setForm({...form, sort_order:v})} />
              <div className="sm:col-span-2">
                <div className="text-sm text-slate-600">Pertanyaan</div>
                <textarea value={form.text} onChange={(e)=>setForm({...form, text:e.target.value})} className="mt-1 w-full min-h-[120px] rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-900/10" />
              </div>
              <div className="flex items-center gap-2">
                <input id="aktif" type="checkbox" checked={form.is_active} onChange={(e)=>setForm({...form, is_active:e.target.checked})} />
                <label htmlFor="aktif" className="text-sm text-slate-700">Aktif</label>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button onClick={()=>setOpen(false)} className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50">Batal</button>
              <button disabled={saving} onClick={save} className="px-5 py-2 rounded-xl bg-slate-900 text-white hover:opacity-95 disabled:opacity-60">
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <div>
      <div className="text-sm text-slate-600">{label}</div>
      <input value={value} onChange={(e)=>onChange(e.target.value)} className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-900/10" />
    </div>
  );
}
