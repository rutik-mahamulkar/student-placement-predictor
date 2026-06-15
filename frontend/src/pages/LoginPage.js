import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(form.email, form.password);
    if (result.success) {
      toast.success("Welcome back!");
      navigate(result.role === "admin" ? "/admin" : "/dashboard");
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      backgroundImage: 'url(/login-bg.png)',
      backgroundSize: '100% 100%',
      backgroundPosition: 'center center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      {/* Dark overlay for readability */}
      <div style={{
        position: 'fixed', inset: 0,
        background: 'rgba(10, 15, 40, 0.45)',
        zIndex: 0,
      }} />
      <div className="auth-card" style={{ position: 'relative', zIndex: 1, maxWidth: '420px', width: '100%' }}>
        <div className="text-center mb-4">
          <i className="fa-solid fa-graduation-cap fa-2x" style={{ color: "#4f46e5" }} />
          <h2 className="mt-2">Welcome Back</h2>
          <p className="text-muted small">Sign in to your PlaceAI account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="mb-4">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn w-100 btn-primary-custom" disabled={loading}>
            {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
            Sign In
          </button>
        </form>

        <p className="text-center mt-3 small text-muted">
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "#4f46e5", fontWeight: 600 }}>Register</Link>
        </p>


      </div>
    </div>
  );
}
