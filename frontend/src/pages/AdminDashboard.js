import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Layout from "../components/Layout";
import API from "../utils/api";

export default function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchStudents = (p = 1, q = "") => {
    API.get(`/admin/students?page=${p}&per_page=20&search=${q}`)
      .then(({ data }) => {
        setStudents(data.students);
        setTotalPages(data.pages);
      });
  };

  useEffect(() => {
    Promise.all([
      API.get("/admin/students?per_page=20"),
      API.get("/admin/analytics"),
    ]).then(([s, a]) => {
      setStudents(s.data.students);
      setTotalPages(s.data.pages);
      setAnalytics(a.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStudents(1, search);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete student "${name}"? This cannot be undone.`)) return;
    try {
      await API.delete(`/admin/student/${id}`);
      setStudents((prev) => prev.filter((s) => s.id !== id));
      toast.success("Student deleted");
    } catch {
      toast.error("Failed to delete student");
    }
  };

  const handleToggle = async (id) => {
    try {
      const { data } = await API.put(`/admin/student/${id}/toggle`);
      setStudents((prev) => prev.map((s) => s.id === id ? { ...s, is_active: data.is_active } : s));
      toast.success(data.message);
    } catch {
      toast.error("Failed to update student");
    }
  };

  const handleExport = () => {
    window.open("http://localhost:5000/api/admin/export", "_blank");
  };

  const statCards = analytics ? [
    { icon: "fa-users", color: "#4f46e5", bg: "#ede9fe", value: analytics.total_students, label: "Total Students" },
    { icon: "fa-circle-check", color: "#059669", bg: "#d1fae5", value: analytics.placed, label: "Placed" },
    { icon: "fa-circle-xmark", color: "#ef4444", bg: "#fee2e2", value: analytics.not_placed, label: "Not Placed" },
    { icon: "fa-percent", color: "#d97706", bg: "#fef3c7", value: `${analytics.placement_rate}%`, label: "Placement Rate" },
    { icon: "fa-star", color: "#0891b2", bg: "#cffafe", value: analytics.avg_cgpa, label: "Avg CGPA" },
    { icon: "fa-chart-line", color: "#7c3aed", bg: "#f3e8ff", value: analytics.total_predictions, label: "Total Predictions" },
  ] : [];

  return (
    <Layout title="Admin Dashboard">
      {loading ? (
        <div className="text-center py-5"><div className="spinner-border" style={{ color: "#4f46e5" }} /></div>
      ) : (
        <>
          {/* Stats */}
          <div className="row g-3 mb-4">
            {statCards.map((s) => (
              <div key={s.label} className="col-6 col-md-4 col-lg-2">
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: s.bg, color: s.color }}>
                    <i className={`fa-solid ${s.icon}`} />
                  </div>
                  <div className="stat-value" style={{ fontSize: "1.5rem" }}>{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Student table */}
          <div className="card-panel">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <h5 className="mb-0"><i className="fa-solid fa-users me-2 text-primary" />Students</h5>
              <div className="d-flex gap-2 flex-wrap">
                <form onSubmit={handleSearch} className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Search name or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ width: "220px" }}
                  />
                  <button type="submit" className="btn btn-sm btn-primary-custom">Search</button>
                </form>
                <button className="btn btn-sm btn-outline-success" onClick={handleExport}>
                  <i className="fa-solid fa-download me-1" />Export CSV
                </button>
              </div>
            </div>

            <div className="table-panel">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>CGPA</th>
                    <th>Predictions</th>
                    <th>Latest</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id}>
                      <td className="fw-semibold">{s.name}</td>
                      <td className="text-muted small">{s.email}</td>
                      <td>{s.details?.cgpa ?? "—"}</td>
                      <td>{s.prediction_count}</td>
                      <td>
                        {s.latest_prediction ? (
                          <span className={`prediction-badge ${s.latest_prediction.prediction === "Placed" ? "placed" : "not-placed"}`}
                            style={{ fontSize: "0.72rem", padding: "0.1rem 0.5rem" }}>
                            {s.latest_prediction.prediction}
                          </span>
                        ) : "—"}
                      </td>
                      <td>
                        <span className={`badge ${s.is_active ? "bg-success" : "bg-secondary"}`}>
                          {s.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <button
                            className="btn btn-xs btn-outline-warning"
                            style={{ fontSize: "0.75rem", padding: "0.2rem 0.5rem" }}
                            onClick={() => handleToggle(s.id)}
                            title={s.is_active ? "Deactivate" : "Activate"}
                          >
                            <i className={`fa-solid ${s.is_active ? "fa-ban" : "fa-check"}`} />
                          </button>
                          <button
                            className="btn btn-xs btn-outline-danger"
                            style={{ fontSize: "0.75rem", padding: "0.2rem 0.5rem" }}
                            onClick={() => handleDelete(s.id, s.name)}
                            title="Delete"
                          >
                            <i className="fa-solid fa-trash" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr><td colSpan={7} className="text-center text-muted py-4">No students found</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="d-flex justify-content-center gap-2 mt-3">
                <button className="btn btn-sm btn-outline-secondary" disabled={page === 1} onClick={() => { setPage(page - 1); fetchStudents(page - 1, search); }}>
                  Previous
                </button>
                <span className="btn btn-sm btn-light disabled">Page {page} of {totalPages}</span>
                <button className="btn btn-sm btn-outline-secondary" disabled={page === totalPages} onClick={() => { setPage(page + 1); fetchStudents(page + 1, search); }}>
                  Next
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
