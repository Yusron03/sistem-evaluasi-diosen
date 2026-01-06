import { useEffect, useState } from "react";
import api from "../api/axios.js";
import Loader from "../components/Loader.jsx";

const emptyForm = { nidn: "", name: "", email: "", department: "", photo_url: "" };

export default function AdminLecturers() {
  const [lecturers, setLecturers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [courseIds, setCourseIds] = useState([]);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const [a, b] = await Promise.all([
      api.get("/admin/lecturers"),
      api.get("/admin/courses"),
    ]);
    setLecturers(a.data || []);
    setCourses(b.data || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditId(null);
    setForm(emptyForm);
    setCourseIds([]);
    setErr("");
    setOpen(true);
  }

  function openEdit(row) {
    setEditId(row.id);
    setForm({
      nidn: row.nidn || "",
      name: row.name || "",
      email: row.email || "",
      department: row.department || "",
      photo_url: row.photo_url || "",
    });
    setCourseIds((row.courses || []).map(c => c.id));
    setErr("");
    setOpen(true);
  }

  async function save() {
    setErr("");
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/admin/lecturers/${editId}`, form);
        await api.post(`/admin/lecturers/${editId}/courses`, { course_ids: courseIds });
      } else {
        await api.post(`/admin/lecturers`, form);
        // refresh to get new id then set courses
        await load();
      }
      setOpen(false);
      await load();
    } catch (e) {
      setErr(e?.response?.data?.message || "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    if (!confirm("Hapus dosen ini?")) return;
    await api.delete(`/admin/lecturers/${id}`);
    await load();
  }

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-8"><Loader /></div>;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Kelola Dosen</h1>
          <p className="text-slate-500 mt-1">Tambah/edit dosen dan atur mata kuliah yang diajar.</p>
        </div>
        <button onClick={openCreate} className="px-4 py-2 rounded-xl bg-slate-900 text-white hover:opacity-95">
          + Tambah Dosen
        </button>
      </div>

      <div className="mt-6 rounded-3xl bg-white shadow-soft border border-slate-100 overflow-hidden">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="text-left px-4 py-3">Dosen</th>
                <th className="text-left px-4 py-3">NIDN</th>
                <th className="text-left px-4 py-3">Prodi</th>
                <th className="text-left px-4 py-3">Mata Kuliah</th>
                <th className="text-right px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lecturers.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={r.photo_url || "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=200"} className="h-10 w-10 rounded-2xl object-cover border border-slate-100" />
                      <div>
                        <div className="font-medium text-slate-900">{r.name}</div>
                        <div className="text-xs text-slate-500">{r.email || "—"}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{r.nidn}</td>
                  <td className="px-4 py-3 text-slate-700">{r.department || "—"}</td>
                  <td className="px-4 py-3 text-slate-700">
                    <div className="flex flex-wrap gap-2">
                      {(r.courses || []).map(c => (
                        <span key={c.id} className="text-xs px-2 py-1 rounded-xl bg-slate-50 border border-slate-100">{c.code}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button onClick={()=>openEdit(r)} className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50">Edit</button>
                      <button onClick={()=>remove(r.id)} className="px-3 py-2 rounded-xl bg-rose-600 text-white hover:opacity-95">Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!lecturers.length ? (
                <tr><td colSpan="5" className="px-4 py-6 text-slate-600">Belum ada data.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-40 bg-black/30 flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white border border-slate-100 shadow-soft p-6">
            <div className="text-lg font-semibold text-slate-900">{editId ? "Edit Dosen" : "Tambah Dosen"}</div>
            {err ? <div className="mt-3 rounded-2xl bg-rose-50 text-rose-700 border border-rose-100 px-4 py-3 text-sm">{err}</div> : null}

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="NIDN" value={form.nidn} onChange={(v)=>setForm({...form, nidn:v})} />
              <Field label="Nama" value={form.name} onChange={(v)=>setForm({...form, name:v})} />
              <Field label="Email" value={form.email} onChange={(v)=>setForm({...form, email:v})} />
              <Field label="Prodi/Departemen" value={form.department} onChange={(v)=>setForm({...form, department:v})} />
              <div className="sm:col-span-2">
                <Field label="Photo URL (opsional)" value={form.photo_url} onChange={(v)=>setForm({...form, photo_url:v})} />
              </div>
            </div>

            <div className="mt-4">
              <div className="text-sm text-slate-600">Mata Kuliah yang diajar</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {courses.map((c) => {
                  const active = courseIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCourseIds(prev => active ? prev.filter(x=>x!==c.id) : [...prev, c.id])}
                      className={"px-3 py-2 rounded-xl text-sm border " + (active ? "bg-slate-900 text-white border-slate-900" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50")}
                    >
                      {c.code}
                    </button>
                  );
                })}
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
