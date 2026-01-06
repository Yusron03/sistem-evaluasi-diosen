import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      login(data);
      nav("/dashboard");
    } catch (e) {
      setErr(e?.response?.data?.message || "Gagal login.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grad flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-soft border border-slate-100 p-7">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-semibold">ED</div>
          <div>
            <div className="text-xl font-semibold text-slate-900">Login</div>
            <div className="text-sm text-slate-500">Masuk untuk memberi penilaian dosen.</div>
          </div>
        </div>

        {err ? <div className="mt-4 rounded-2xl bg-rose-50 text-rose-700 border border-rose-100 px-4 py-3 text-sm">{err}</div> : null}

        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          <div>
            <label className="text-sm text-slate-600">Email</label>
            <input className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-900/10"
              value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="mhs1@kampus.ac.id" />
          </div>
          <div>
            <label className="text-sm text-slate-600">Password</label>
            <input type="password" className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-900/10"
              value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="••••••••" />
          </div>

          <button disabled={loading} className="w-full rounded-2xl bg-slate-900 text-white px-4 py-3 font-medium hover:opacity-95 disabled:opacity-60">
            {loading ? "Memproses..." : "Masuk"}
          </button>

          <div className="text-sm text-slate-600 text-center">
            Belum punya akun? <Link className="text-slate-900 font-medium underline" to="/register">Daftar</Link>
          </div>

          <div className="mt-2 text-xs text-slate-500">
            Demo akun: <br/>
            Admin: <b>admin@kampus.ac.id</b> / <b>Admin123!</b> <br/>
            Mhs: <b>mhs1@kampus.ac.id</b> / <b>Mhs12345</b>
          </div>
        </form>
      </div>
    </div>
  );
}
