import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios.js";

export default function Register() {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setErr(""); setOk("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", { name, email, password });
      setOk(data?.message || "Registrasi berhasil.");
      setTimeout(() => nav("/login"), 700);
    } catch (e) {
      setErr(e?.response?.data?.message || "Gagal registrasi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grad flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-soft border border-slate-100 p-7">
        <div className="text-xl font-semibold text-slate-900">Registrasi Mahasiswa</div>
        <div className="text-sm text-slate-500 mt-1">Buat akun untuk login & mengisi penilaian.</div>

        {err ? <div className="mt-4 rounded-2xl bg-rose-50 text-rose-700 border border-rose-100 px-4 py-3 text-sm">{err}</div> : null}
        {ok ? <div className="mt-4 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 px-4 py-3 text-sm">{ok}</div> : null}

        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          <div>
            <label className="text-sm text-slate-600">Nama</label>
            <input className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-900/10"
              value={name} onChange={(e)=>setName(e.target.value)} placeholder="Nama lengkap" />
          </div>
          <div>
            <label className="text-sm text-slate-600">Email</label>
            <input className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-900/10"
              value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="nama@kampus.ac.id" />
          </div>
          <div>
            <label className="text-sm text-slate-600">Password</label>
            <input type="password" className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-900/10"
              value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Minimal 8 char + huruf & angka" />
          </div>

          <button disabled={loading} className="w-full rounded-2xl bg-slate-900 text-white px-4 py-3 font-medium hover:opacity-95 disabled:opacity-60">
            {loading ? "Memproses..." : "Daftar"}
          </button>

          <div className="text-sm text-slate-600 text-center">
            Sudah punya akun? <Link className="text-slate-900 font-medium underline" to="/login">Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
