import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { LogOut, GraduationCap, Shield } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="h-9 w-9 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-soft">ED</span>
          <span>Evaluasi Dosen</span>
        </Link>

        <nav className="flex items-center gap-2">
          <NavLink
            to="/dashboard"
            className={({isActive}) => "px-3 py-2 rounded-xl text-sm " + (isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")}
          >
            Dashboard
          </NavLink>

          {user?.role === "admin" && (
            <>
              <NavLink to="/admin" className={({isActive}) => "px-3 py-2 rounded-xl text-sm " + (isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")}>
                Admin
              </NavLink>
              <NavLink to="/admin/lecturers" className={({isActive}) => "px-3 py-2 rounded-xl text-sm " + (isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")}>
                Dosen
              </NavLink>
              <NavLink to="/admin/courses" className={({isActive}) => "px-3 py-2 rounded-xl text-sm " + (isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")}>
                MK
              </NavLink>
              <NavLink to="/admin/questions" className={({isActive}) => "px-3 py-2 rounded-xl text-sm " + (isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")}>
                Pertanyaan
              </NavLink>
            </>
          )}

          <div className="ml-2 flex items-center gap-2">
            <span className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-700">
              {user?.role === "admin" ? <Shield size={16} /> : <GraduationCap size={16} />}
              <span className="truncate max-w-[220px]">{user?.name}</span>
            </span>

            <button onClick={logout} className="px-3 py-2 rounded-xl bg-slate-900 text-white text-sm flex items-center gap-2 hover:opacity-95">
              <LogOut size={16} />
              Keluar
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
