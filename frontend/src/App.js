import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { AuthProvider, useAuth } from "./context/AuthContext";

// Pages
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import StudentDashboard from "./pages/StudentDashboard";
import ProfilePage from "./pages/ProfilePage";
import PredictionPage from "./pages/PredictionPage";
import PredictionHistoryPage from "./pages/PredictionHistoryPage";
import ResumeAnalyzerPage from "./pages/ResumeAnalyzerPage";
import SkillGapPage from "./pages/SkillGapPage";
import AdminDashboard from "./pages/AdminDashboard";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
import JobMatchPage from "./pages/JobMatchPage";

// Route guards
function PrivateRoute({ children, role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

          {/* Student */}
          <Route path="/dashboard" element={<PrivateRoute role="student"><StudentDashboard /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute role="student"><ProfilePage /></PrivateRoute>} />
          <Route path="/predict" element={<PrivateRoute role="student"><PredictionPage /></PrivateRoute>} />
          <Route path="/history" element={<PrivateRoute role="student"><PredictionHistoryPage /></PrivateRoute>} />
          <Route path="/resume" element={<PrivateRoute role="student"><ResumeAnalyzerPage /></PrivateRoute>} />
          <Route path="/skill-gap" element={<PrivateRoute role="student"><SkillGapPage /></PrivateRoute>} />
          <Route path="/job-match" element={<PrivateRoute role="student"><JobMatchPage /></PrivateRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>} />
          <Route path="/admin/analytics" element={<PrivateRoute role="admin"><AnalyticsDashboard /></PrivateRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <ToastContainer position="top-right" autoClose={3000} />
    </AuthProvider>
  );
}
