import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import StudentDashboard from "./pages/StudentDashboard.jsx";
import RateLecturer from "./pages/RateLecturer.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminLecturers from "./pages/AdminLecturers.jsx";
import AdminCourses from "./pages/AdminCourses.jsx";
import AdminQuestions from "./pages/AdminQuestions.jsx";
import NotFound from "./pages/NotFound.jsx";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import Navbar from "./components/Navbar.jsx";

function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? "/dashboard" : "/login"} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <div className="min-h-screen bg-slate-50">
                <Navbar />
                <StudentDashboard />
              </div>
            </ProtectedRoute>
          }
        />

        <Route
          path="/rate/:id"
          element={
            <ProtectedRoute>
              <div className="min-h-screen bg-slate-50">
                <Navbar />
                <RateLecturer />
              </div>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <div className="min-h-screen bg-slate-50">
                <Navbar />
                <AdminDashboard />
              </div>
            </AdminRoute>
          }
        />
        <Route
          path="/admin/lecturers"
          element={
            <AdminRoute>
              <div className="min-h-screen bg-slate-50">
                <Navbar />
                <AdminLecturers />
              </div>
            </AdminRoute>
          }
        />
        <Route
          path="/admin/courses"
          element={
            <AdminRoute>
              <div className="min-h-screen bg-slate-50">
                <Navbar />
                <AdminCourses />
              </div>
            </AdminRoute>
          }
        />
        <Route
          path="/admin/questions"
          element={
            <AdminRoute>
              <div className="min-h-screen bg-slate-50">
                <Navbar />
                <AdminQuestions />
              </div>
            </AdminRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
