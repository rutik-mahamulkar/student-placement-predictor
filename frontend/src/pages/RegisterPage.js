import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    if (form.password.length < 8) e.password = "Password must be at least 8 characters";
    if (form.password !== form.confirm) e.confirm = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const result = await register(form.name, form.email, form.password);
    if (result.success) {
      toast.success("Account created! Welcome to PlaceAI.");
      navigate("/dashboard");
    } else {
      toast.error(result.error);
    }
  };

  const field = (key, label, type = "text", placeholder = "") => (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <input
        type={type}
        className={`form-control ${errors[key] ? "is-invalid" : ""}`}
        placeholder={placeholder}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
      {errors[key] && <div className="invalid-feedback">{errors[key]}</div>}
    </div>
  );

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
      {/* Dark overlay */}
      <div style={{
        position: 'fixed', inset: 0,
        background: 'rgba(10, 15, 40, 0.45)',
        zIndex: 0,
      }} />
      <div className="auth-card" style={{ position: 'relative', zIndex: 1, maxWidth: '440px', width: '100%' }}>
        <div className="text-center mb-4">
          <i className="fa-solid fa-user-plus fa-2x" style={{ color: "#4f46e5" }} />
          <h2 className="mt-2">Create Account</h2>
          <p className="text-muted small">Join PlaceAI and predict your placement</p>
        </div>

        <form onSubmit={handleSubmit}>
          {field("name", "Full Name", "text", "John Doe")}
          {field("email", "Email Address", "email", "you@example.com")}
          {field("password", "Password", "password", "Min. 8 characters")}
          {field("confirm", "Confirm Password", "password", "Re-enter password")}
          <button type="submit" className="btn w-100 btn-primary-custom mt-1" disabled={loading}>
            {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
            Create Account
          </button>
        </form>

        <p className="text-center mt-3 small text-muted">
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#4f46e5", fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
