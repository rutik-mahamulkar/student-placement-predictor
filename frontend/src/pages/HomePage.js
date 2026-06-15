import React from "react";
import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#1e1b4b 0%,#4f46e5 50%,#06b6d4 100%)" }}>
      {/* Navbar */}
      <nav style={{ padding: "1rem 2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h4 style={{ color: "#fff", margin: 0, fontWeight: 700 }}>
          <i className="fa-solid fa-graduation-cap me-2" />
          Place<span style={{ color: "#06b6d4" }}>AI</span>
        </h4>
        <div style={{ display: "flex", gap: "1rem" }}>
          <Link to="/login" className="btn btn-outline-light btn-sm">Login</Link>
          <Link to="/register" className="btn btn-light btn-sm fw-semibold">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ textAlign: "center", padding: "5rem 2rem 3rem", color: "#fff" }}>
        <div style={{ display: "inline-block", background: "rgba(255,255,255,0.15)", borderRadius: "50px", padding: "0.4rem 1.2rem", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
          🤖 AI-Powered Placement Prediction
        </div>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3.5rem)", fontWeight: 800, lineHeight: 1.2, marginBottom: "1.5rem" }}>
          Know Your Placement<br />Chances Before You Apply
        </h1>
        <p style={{ fontSize: "1.1rem", opacity: 0.85, maxWidth: "600px", margin: "0 auto 2.5rem" }}>
          Enter your academic details, skills, and experience. Our ML models predict your placement probability and give you personalised improvement tips.
        </p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/register" className="btn btn-light btn-lg fw-bold px-4">
            Start Predicting <i className="fa-solid fa-arrow-right ms-2" />
          </Link>
          <Link to="/login" className="btn btn-outline-light btn-lg px-4">Login</Link>
        </div>
      </div>

      {/* Feature cards */}
      <div style={{ display: "flex", gap: "1.5rem", justifyContent: "center", flexWrap: "wrap", padding: "2rem" }}>
        {[
          { icon: "fa-brain", title: "3 ML Models", desc: "Logistic Regression, Decision Tree & Random Forest — best model auto-selected." },
          { icon: "fa-chart-pie", title: "Analytics Dashboard", desc: "Visual charts for placement trends, department stats, and monthly reports." },
          { icon: "fa-file-pdf", title: "Resume Analyzer", desc: "Upload your PDF resume and auto-extract skills for gap analysis." },
          { icon: "fa-lightbulb", title: "Smart Recommendations", desc: "Personalised tips to improve your placement probability score." },
        ].map((f) => (
          <div key={f.title} style={{ background: "rgba(255,255,255,0.1)", backdropFilter: "blur(10px)", borderRadius: "16px", padding: "1.5rem", width: "220px", color: "#fff", textAlign: "center" }}>
            <i className={`fa-solid ${f.icon}`} style={{ fontSize: "2rem", marginBottom: "0.75rem", color: "#06b6d4" }} />
            <h6 style={{ fontWeight: 700, marginBottom: "0.5rem" }}>{f.title}</h6>
            <p style={{ fontSize: "0.82rem", opacity: 0.8, margin: 0 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
