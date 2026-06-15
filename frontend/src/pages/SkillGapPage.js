import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import API from "../utils/api";

export default function SkillGapPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/skill-gap")
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Skill Gap Analysis">
      {loading ? (
        <div className="text-center py-5"><div className="spinner-border" style={{ color: "#4f46e5" }} /></div>
      ) : data ? (
        <div className="row g-4">
          {/* Match score */}
          <div className="col-12">
            <div className="card-panel" style={{ background: "linear-gradient(135deg,#4f46e5,#06b6d4)", color: "#fff" }}>
              <div className="d-flex align-items-center gap-4 flex-wrap">
                <div>
                  <div style={{ fontSize: "3rem", fontWeight: 800 }}>{data.match_percentage}%</div>
                  <div style={{ opacity: 0.85 }}>Skill Match Score</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div className="progress" style={{ height: "12px", background: "rgba(255,255,255,0.3)" }}>
                    <div className="progress-bar" style={{ width: `${data.match_percentage}%`, background: "#fff" }} />
                  </div>
                  <p className="mt-2 mb-0" style={{ opacity: 0.85, fontSize: "0.9rem" }}>
                    You have {data.present_skills.length} of {data.required_skills.length} required skills.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Present skills */}
          <div className="col-md-6">
            <div className="card-panel">
              <h5><i className="fa-solid fa-circle-check me-2 text-success" />Skills You Have</h5>
              {data.present_skills.length > 0 ? (
                data.present_skills.map((s) => (
                  <span key={s} className="skill-tag present">{s}</span>
                ))
              ) : (
                <p className="text-muted small">No matching skills found. Update your profile or upload a resume.</p>
              )}
            </div>
          </div>

          {/* Missing skills */}
          <div className="col-md-6">
            <div className="card-panel">
              <h5><i className="fa-solid fa-circle-xmark me-2 text-danger" />Skills to Learn</h5>
              {data.missing_skills.map((s) => (
                <span key={s} className="skill-tag missing">{s}</span>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="col-12">
            <div className="card-panel">
              <h5><i className="fa-solid fa-lightbulb me-2 text-warning" />Recommendations</h5>
              <div className="row g-3">
                {data.recommendations.map((r, i) => (
                  <div key={i} className="col-md-4">
                    <div className="d-flex align-items-center gap-2 p-3 rounded" style={{ background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                      <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#ede9fe", color: "#4f46e5", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>
                        {i + 1}
                      </div>
                      <span style={{ fontSize: "0.9rem" }}>{r}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* All current skills */}
          <div className="col-12">
            <div className="card-panel">
              <h5><i className="fa-solid fa-tags me-2 text-info" />All Your Skills</h5>
              {data.current_skills.length > 0 ? (
                data.current_skills.map((s) => <span key={s} className="skill-tag">{s}</span>)
              ) : (
                <p className="text-muted small">No skills found. Add skills in your profile or upload a resume.</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="card-panel text-center py-5">
          <p className="text-muted">Could not load skill gap data.</p>
        </div>
      )}
    </Layout>
  );
}
