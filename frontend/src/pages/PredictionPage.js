import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Layout from "../components/Layout";
import API from "../utils/api";

export default function PredictionPage() {
  const [form, setForm] = useState({
    cgpa: "", internships: "", projects: "", certifications: "",
    communication_score: "", aptitude_score: "", attendance: "", skills: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [prefilling, setPrefilling] = useState(true);

  // Pre-fill from saved profile
  useEffect(() => {
    API.get("/profile").then(({ data }) => {
      const d = data.details || {};
      setForm({
        cgpa: d.cgpa ?? "",
        internships: d.internships ?? "",
        projects: d.projects ?? "",
        certifications: d.certifications ?? "",
        communication_score: d.communication_score ?? "",
        aptitude_score: d.aptitude_score ?? "",
        attendance: d.attendance ?? "",
        skills: Array.isArray(d.skills) ? d.skills.join(", ") : (d.skills || ""),
      });
    }).finally(() => setPrefilling(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const payload = {
        cgpa: parseFloat(form.cgpa),
        internships: parseInt(form.internships),
        projects: parseInt(form.projects),
        certifications: parseInt(form.certifications),
        communication_score: parseFloat(form.communication_score),
        aptitude_score: parseFloat(form.aptitude_score),
        attendance: parseFloat(form.attendance),
        skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
      };
      const { data } = await API.post("/predict", payload);
      setResult(data);
      toast.success("Prediction complete!");
    } catch (err) {
      toast.error(err.response?.data?.error || "Prediction failed");
    } finally {
      setLoading(false);
    }
  };

  const numField = (key, label, min, max, placeholder) => (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <input
        type="number"
        className="form-control"
        placeholder={placeholder}
        value={form[key]}
        min={min}
        max={max}
        step="any"
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        required
      />
    </div>
  );

  const probColor = (p) => {
    if (p >= 70) return "#10b981";
    if (p >= 50) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <Layout title="Placement Prediction">
      {prefilling ? (
        <div className="text-center py-5"><div className="spinner-border" style={{ color: "#4f46e5" }} /></div>
      ) : (
        <div className="row g-4">
          {/* Form */}
          <div className="col-lg-6">
            <div className="card-panel">
              <h5><i className="fa-solid fa-brain me-2 text-primary" />Enter Your Details</h5>
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-6">{numField("cgpa", "CGPA (0–10)", 0, 10, "8.5")}</div>
                  <div className="col-6">{numField("internships", "Internships", 0, null, "2")}</div>
                  <div className="col-6">{numField("projects", "Projects", 0, null, "3")}</div>
                  <div className="col-6">{numField("certifications", "Certifications", 0, null, "4")}</div>
                  <div className="col-6">{numField("communication_score", "Communication (0–10)", 0, 10, "7")}</div>
                  <div className="col-6">{numField("aptitude_score", "Aptitude (0–100)", 0, 100, "75")}</div>
                  <div className="col-12">{numField("attendance", "Attendance (%)", 0, 100, "85")}</div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Skills (comma-separated)</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    placeholder="Python, SQL, React..."
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-primary-custom w-100" disabled={loading}>
                  {loading
                    ? <><span className="spinner-border spinner-border-sm me-2" />Predicting...</>
                    : <><i className="fa-solid fa-wand-magic-sparkles me-2" />Predict Placement</>}
                </button>
              </form>
            </div>
          </div>

          {/* Result */}
          <div className="col-lg-6">
            {result ? (
              <>
                {/* Main result */}
                <div className="card-panel text-center mb-3">
                  <h5 className="mb-3">Prediction Result</h5>
                  <span className={`prediction-badge ${result.prediction === "Placed" ? "placed" : "not-placed"} mb-3`}>
                    <i className={`fa-solid ${result.prediction === "Placed" ? "fa-circle-check" : "fa-circle-xmark"}`} />
                    {result.prediction}
                  </span>

                  {/* Probability ring */}
                  <div className="my-3">
                    <div
                      className="probability-ring"
                      style={{
                        background: `conic-gradient(${probColor(result.probability)} ${result.probability}%, #e2e8f0 0)`,
                        color: probColor(result.probability),
                      }}
                    >
                      {result.probability.toFixed(1)}%
                    </div>
                    <p className="text-muted small mt-2">Placement Probability (Random Forest)</p>
                  </div>
                </div>

                {/* Model comparison */}
                <div className="card-panel mb-3">
                  <h5>Model Scores</h5>
                  {[
                    { label: "Logistic Regression", val: result.lr_probability, color: "#4f46e5" },
                    { label: "Decision Tree", val: result.dt_probability, color: "#0891b2" },
                    { label: "Random Forest", val: result.rf_probability, color: "#059669" },
                  ].map((m) => (
                    <div key={m.label} className="mb-2">
                      <div className="d-flex justify-content-between small mb-1">
                        <span>{m.label}</span>
                        <strong>{m.val?.toFixed(1)}%</strong>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar"
                          style={{ width: `${m.val}%`, background: m.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recommendations */}
                {result.recommendations?.length > 0 && (
                  <div className="card-panel">
                    <h5><i className="fa-solid fa-lightbulb me-2 text-warning" />Recommendations</h5>
                    <ul className="list-unstyled mb-0">
                      {result.recommendations.map((r, i) => (
                        <li key={i} className="d-flex align-items-start gap-2 mb-2">
                          <i className="fa-solid fa-arrow-right mt-1" style={{ color: "#4f46e5", fontSize: "0.8rem" }} />
                          <span style={{ fontSize: "0.9rem" }}>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <div className="card-panel text-center" style={{ padding: "3rem" }}>
                <i className="fa-solid fa-brain fa-3x mb-3" style={{ color: "#e2e8f0" }} />
                <p className="text-muted">Fill in your details and click Predict to see your placement probability.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
