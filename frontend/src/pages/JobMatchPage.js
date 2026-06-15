import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import API from "../utils/api";

export default function JobMatchPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/job-match")
      .then(({ data }) => setData(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Layout title="Job Role Matcher">
        <div className="text-center py-5">
          <div className="spinner-border" style={{ color: "#4f46e5" }} />
        </div>
      </Layout>
    );
  }

  if (!data || !data.matches) {
    return (
      <Layout title="Job Role Matcher">
        <div className="card-panel text-center py-5">
          <i className="fa-solid fa-briefcase fa-3x mb-3" style={{ color: "#e2e8f0" }} />
          <p className="text-muted">
            No skills found. Please update your profile with skills first.
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Job Role Matcher">
      {/* Summary */}
      <div className="card-panel mb-4" style={{ background: "linear-gradient(135deg,#4f46e5,#06b6d4)", color: "#fff" }}>
        <div className="row align-items-center">
          <div className="col-md-8">
            <h4 className="fw-bold mb-2">
              <i className="fa-solid fa-briefcase me-2" />
              You're eligible for {data.eligible_roles} out of {data.total_roles} roles
            </h4>
            <p className="mb-0" style={{ opacity: 0.9 }}>
              Based on your {data.student_skills.length} skills, here are your best job matches
            </p>
          </div>
          <div className="col-md-4 text-end">
            <div style={{ fontSize: "3rem", fontWeight: 800 }}>
              {data.eligible_roles}
            </div>
            <div style={{ opacity: 0.85 }}>Eligible Roles</div>
          </div>
        </div>
      </div>

      {/* Job cards */}
      <div className="row g-3">
        {data.matches.map((job) => (
          <div key={job.role} className="col-md-6">
            <div className="card-panel" style={{ 
              borderLeft: `4px solid ${job.color}`,
              opacity: job.eligible ? 1 : 0.7,
            }}>
              <div className="d-flex align-items-start gap-3 mb-3">
                <div style={{
                  width: 50, height: 50, borderRadius: "12px",
                  background: job.color + "15", color: job.color,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "1.5rem", flexShrink: 0,
                }}>
                  <i className={`fa-solid ${job.icon}`} />
                </div>
                <div style={{ flex: 1 }}>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <h5 className="mb-0 fw-bold">{job.role}</h5>
                    {!job.eligible && (
                      <span className="badge bg-warning text-dark" style={{ fontSize: "0.7rem" }}>
                        Need More Skills
                      </span>
                    )}
                  </div>
                  <p className="text-muted small mb-2">{job.description}</p>
                  <div className="d-flex gap-3 small">
                    <span>
                      <i className="fa-solid fa-indian-rupee-sign me-1" style={{ color: job.color }} />
                      {job.avg_salary}
                    </span>
                    <span>
                      <i className="fa-solid fa-check-circle me-1" style={{ color: job.color }} />
                      {job.req_matched_count}/{job.required_count} required
                    </span>
                  </div>
                </div>
              </div>

              {/* Match percentage */}
              <div className="mb-3">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-semibold">Match Score</span>
                  <strong style={{ color: job.color }}>{job.match_percentage}%</strong>
                </div>
                <div className="progress" style={{ height: "10px", borderRadius: "5px", background: "#e2e8f0" }}>
                  <div
                    className="progress-bar"
                    style={{
                      width: `${job.match_percentage}%`,
                      background: job.color,
                      borderRadius: "5px",
                      transition: "width 0.6s",
                    }}
                  />
                </div>
              </div>

              {/* What to do for 100% */}
              {job.todo.length > 0 && (
                <details>
                  <summary className="fw-semibold small mb-2" style={{ cursor: "pointer", color: job.color }}>
                    <i className="fa-solid fa-lightbulb me-1" />
                    What to do for 100% match ({job.todo.length} skills)
                  </summary>
                  <div className="mt-2">
                    {job.todo.slice(0, 6).map((item, i) => (
                      <div key={i} className="d-flex align-items-center gap-2 mb-1 small">
                        <span
                          className="badge"
                          style={{
                            background: item.priority === "high" ? "#fee2e2" : "#fef3c7",
                            color: item.priority === "high" ? "#991b1b" : "#92400e",
                            fontSize: "0.65rem",
                          }}
                        >
                          {item.priority}
                        </span>
                        <span>{item.skill}</span>
                        <span className="text-muted" style={{ fontSize: "0.75rem" }}>• {item.reason}</span>
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}
