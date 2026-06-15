import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import API from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([API.get("/profile"), API.get("/predictions")])
      .then(([p, pr]) => {
        setProfile(p.data);
        setPredictions(pr.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const latest = predictions[0];
  const details = profile?.details;

  const stats = [
    {
      icon: "fa-chart-line",
      color: "#4f46e5",
      bg: "#ede9fe",
      value: details?.cgpa ?? "—",
      label: "CGPA",
    },
    {
      icon: "fa-briefcase",
      color: "#0891b2",
      bg: "#cffafe",
      value: details?.internships ?? 0,
      label: "Internships",
    },
    {
      icon: "fa-folder-open",
      color: "#059669",
      bg: "#d1fae5",
      value: details?.projects ?? 0,
      label: "Projects",
    },
    {
      icon: "fa-certificate",
      color: "#d97706",
      bg: "#fef3c7",
      value: details?.certifications ?? 0,
      label: "Certifications",
    },
  ];

  return (
    <Layout title="Student Dashboard">
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" style={{ color: "#4f46e5" }} />
        </div>
      ) : (
        <>
          {/* Welcome */}
          <div className="card-panel" style={{ background: "linear-gradient(135deg,#4f46e5,#06b6d4)", color: "#fff" }}>
            <h4 style={{ fontWeight: 700 }}>Welcome back, {user?.name}! 👋</h4>
            <p style={{ opacity: 0.9, marginBottom: "1rem" }}>
              {latest
                ? `Your latest prediction: ${latest.prediction} (${latest.probability.toFixed(1)}%)`
                : "You haven't run a prediction yet. Get started below!"}
            </p>
            <Link to="/predict" className="btn btn-light btn-sm fw-semibold">
              <i className="fa-solid fa-brain me-2" />Run Prediction
            </Link>
          </div>

          {/* Stats */}
          <div className="row g-3 mb-4">
            {stats.map((s) => (
              <div key={s.label} className="col-6 col-md-3">
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: s.bg, color: s.color }}>
                    <i className={`fa-solid ${s.icon}`} />
                  </div>
                  <div className="stat-value">{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div className="row g-3 mb-4">
            {[
              { to: "/profile", icon: "fa-user-pen", label: "Update Profile", color: "#4f46e5" },
              { to: "/predict", icon: "fa-brain", label: "Run Prediction", color: "#059669" },
              { to: "/resume", icon: "fa-file-pdf", label: "Upload Resume", color: "#d97706" },
              { to: "/skill-gap", icon: "fa-chart-bar", label: "Skill Gap", color: "#0891b2" },
            ].map((a) => (
              <div key={a.to} className="col-6 col-md-3">
                <Link to={a.to} style={{ textDecoration: "none" }}>
                  <div className="stat-card text-center" style={{ cursor: "pointer" }}>
                    <i className={`fa-solid ${a.icon} fa-2x mb-2`} style={{ color: a.color }} />
                    <div style={{ fontWeight: 600, fontSize: "0.9rem", color: "#1e293b" }}>{a.label}</div>
                  </div>
                </Link>
              </div>
            ))}
          </div>

          {/* Recent predictions */}
          {predictions.length > 0 && (
            <div className="card-panel">
              <h5>Recent Predictions</h5>
              <div className="table-panel">
                <table className="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Result</th>
                      <th>Probability</th>
                      <th>CGPA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {predictions.slice(0, 5).map((p) => (
                      <tr key={p.id}>
                        <td>{new Date(p.created_at).toLocaleDateString()}</td>
                        <td>
                          <span className={`prediction-badge ${p.prediction === "Placed" ? "placed" : "not-placed"}`} style={{ fontSize: "0.8rem", padding: "0.2rem 0.75rem" }}>
                            {p.prediction}
                          </span>
                        </td>
                        <td>{p.probability.toFixed(1)}%</td>
                        <td>{p.input_snapshot?.cgpa ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
