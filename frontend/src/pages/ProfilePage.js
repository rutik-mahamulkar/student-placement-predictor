import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Layout from "../components/Layout";
import API from "../utils/api";

const DEPARTMENTS = ["Computer Science", "Information Technology", "Electronics", "Mechanical", "Civil", "MBA", "Other"];

export default function ProfilePage() {
  const [form, setForm] = useState({
    name: "", department: "", contact: "", graduation_year: "",
    cgpa: "", internships: "", projects: "", certifications: "",
    communication_score: "", aptitude_score: "", attendance: "",
    skills: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    API.get("/profile").then(({ data }) => {
      const d = data.details || {};
      setForm({
        name: data.name || "",
        department: d.department || "",
        contact: d.contact || "",
        graduation_year: d.graduation_year || "",
        cgpa: d.cgpa ?? "",
        internships: d.internships ?? "",
        projects: d.projects ?? "",
        certifications: d.certifications ?? "",
        communication_score: d.communication_score ?? "",
        aptitude_score: d.aptitude_score ?? "",
        attendance: d.attendance ?? "",
        skills: Array.isArray(d.skills) ? d.skills.join(", ") : (d.skills || ""),
      });
    }).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
        cgpa: parseFloat(form.cgpa),
        internships: parseInt(form.internships),
        projects: parseInt(form.projects),
        certifications: parseInt(form.certifications),
        communication_score: parseFloat(form.communication_score),
        aptitude_score: parseFloat(form.aptitude_score),
        attendance: parseFloat(form.attendance),
        graduation_year: parseInt(form.graduation_year),
      };
      await API.put("/profile", payload);
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const f = (key, label, type = "text", placeholder = "", min, max) => (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <input
        type={type}
        className="form-control"
        placeholder={placeholder}
        value={form[key]}
        min={min}
        max={max}
        step={type === "number" ? "any" : undefined}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </div>
  );

  return (
    <Layout title="My Profile">
      {loading ? (
        <div className="text-center py-5"><div className="spinner-border" style={{ color: "#4f46e5" }} /></div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="row g-4">
            {/* Personal Info */}
            <div className="col-md-6">
              <div className="card-panel">
                <h5><i className="fa-solid fa-user me-2 text-primary" />Personal Information</h5>
                {f("name", "Full Name", "text", "Your full name")}
                <div className="mb-3">
                  <label className="form-label">Department</label>
                  <select className="form-select" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                    <option value="">Select department</option>
                    {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
                {f("contact", "Contact Number", "text", "+91 9876543210")}
                {f("graduation_year", "Graduation Year", "number", "2025", 2000, 2099)}
              </div>
            </div>

            {/* Academic Details */}
            <div className="col-md-6">
              <div className="card-panel">
                <h5><i className="fa-solid fa-book me-2 text-success" />Academic Details</h5>
                {f("cgpa", "CGPA (0–10)", "number", "8.5", 0, 10)}
                {f("internships", "Internships Count", "number", "2", 0)}
                {f("projects", "Projects Count", "number", "3", 0)}
                {f("certifications", "Certifications Count", "number", "4", 0)}
              </div>
            </div>

            {/* Scores */}
            <div className="col-md-6">
              <div className="card-panel">
                <h5><i className="fa-solid fa-star me-2 text-warning" />Scores</h5>
                {f("communication_score", "Communication Score (0–10)", "number", "7.5", 0, 10)}
                {f("aptitude_score", "Aptitude Score (0–100)", "number", "75", 0, 100)}
                {f("attendance", "Attendance (%)", "number", "85", 0, 100)}
              </div>
            </div>

            {/* Skills */}
            <div className="col-md-6">
              <div className="card-panel">
                <h5><i className="fa-solid fa-code me-2 text-info" />Skills</h5>
                <div className="mb-3">
                  <label className="form-label">Skills (comma-separated)</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Python, SQL, React, Machine Learning, Git..."
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  />
                  <small className="text-muted">Enter up to 50 skills separated by commas</small>
                </div>
                {/* Preview tags */}
                <div>
                  {form.skills.split(",").filter((s) => s.trim()).map((s) => (
                    <span key={s} className="skill-tag">{s.trim()}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="text-end mt-2">
            <button type="submit" className="btn btn-primary-custom px-5" disabled={saving}>
              {saving ? <span className="spinner-border spinner-border-sm me-2" /> : <i className="fa-solid fa-floppy-disk me-2" />}
              Save Profile
            </button>
          </div>
        </form>
      )}
    </Layout>
  );
}
