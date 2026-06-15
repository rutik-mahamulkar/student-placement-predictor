import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import API from "../utils/api";

export default function PredictionHistoryPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/predictions")
      .then(({ data }) => setRecords(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Prediction History">
      {loading ? (
        <div className="text-center py-5"><div className="spinner-border" style={{ color: "#4f46e5" }} /></div>
      ) : records.length === 0 ? (
        <div className="card-panel text-center py-5">
          <i className="fa-solid fa-clock-rotate-left fa-3x mb-3" style={{ color: "#e2e8f0" }} />
          <p className="text-muted">No predictions yet. Run your first prediction!</p>
        </div>
      ) : (
        <div className="card-panel">
          <h5 className="mb-3">
            <i className="fa-solid fa-clock-rotate-left me-2 text-primary" />
            All Predictions ({records.length})
          </h5>
          <div className="table-panel">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Result</th>
                  <th>RF Prob.</th>
                  <th>LR Prob.</th>
                  <th>DT Prob.</th>
                  <th>CGPA</th>
                  <th>Internships</th>
                  <th>Attendance</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r, i) => (
                  <tr key={r.id}>
                    <td className="text-muted small">{i + 1}</td>
                    <td>{new Date(r.created_at).toLocaleString()}</td>
                    <td>
                      <span className={`prediction-badge ${r.prediction === "Placed" ? "placed" : "not-placed"}`}
                        style={{ fontSize: "0.75rem", padding: "0.15rem 0.6rem" }}>
                        {r.prediction}
                      </span>
                    </td>
                    <td><strong>{r.rf_probability?.toFixed(1)}%</strong></td>
                    <td>{r.lr_probability?.toFixed(1)}%</td>
                    <td>{r.dt_probability?.toFixed(1)}%</td>
                    <td>{r.input_snapshot?.cgpa ?? "—"}</td>
                    <td>{r.input_snapshot?.internships ?? "—"}</td>
                    <td>{r.input_snapshot?.attendance ?? "—"}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Recommendations from latest */}
          {records[0]?.recommendations?.length > 0 && (
            <div className="mt-4">
              <h6 className="fw-semibold mb-2">Latest Recommendations</h6>
              {records[0].recommendations.map((r, i) => (
                <div key={i} className="d-flex align-items-start gap-2 mb-1">
                  <i className="fa-solid fa-circle-dot mt-1" style={{ color: "#4f46e5", fontSize: "0.7rem" }} />
                  <span style={{ fontSize: "0.88rem" }}>{r}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}
