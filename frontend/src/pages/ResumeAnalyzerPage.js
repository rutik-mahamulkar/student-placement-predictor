import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Layout from "../components/Layout";
import API from "../utils/api";

export default function ResumeAnalyzerPage() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/resume")
      .then(({ data }) => setResume(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error("Please select a file");
    setUploading(true);
    const fd = new FormData();
    fd.append("resume", file);
    try {
      const { data } = await API.post("/upload-resume", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResume(data.resume);
      toast.success(`Resume uploaded! ${data.extracted_skills.length} skills extracted.`);
    } catch (err) {
      toast.error(err.response?.data?.error || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Layout title="Resume Analyzer">
      <div className="row g-4">
        {/* Upload */}
        <div className="col-md-5">
          <div className="card-panel">
            <h5><i className="fa-solid fa-file-pdf me-2 text-danger" />Upload Resume</h5>
            <form onSubmit={handleUpload}>
              <div
                className="border-2 border-dashed rounded p-4 text-center mb-3"
                style={{ borderColor: "#e2e8f0", background: "#f8fafc", cursor: "pointer" }}
                onClick={() => document.getElementById("resumeInput").click()}
              >
                <i className="fa-solid fa-cloud-arrow-up fa-2x mb-2" style={{ color: "#94a3b8" }} />
                <p className="mb-1 text-muted small">Click to select or drag & drop</p>
                <p className="text-muted" style={{ fontSize: "0.75rem" }}>PDF or DOCX, max 5 MB</p>
                {file && <p className="text-primary small fw-semibold mt-1">{file.name}</p>}
              </div>
              <input
                id="resumeInput"
                type="file"
                accept=".pdf,.docx"
                style={{ display: "none" }}
                onChange={(e) => setFile(e.target.files[0])}
              />
              <button type="submit" className="btn btn-primary-custom w-100" disabled={uploading || !file}>
                {uploading
                  ? <><span className="spinner-border spinner-border-sm me-2" />Analyzing...</>
                  : <><i className="fa-solid fa-magnifying-glass me-2" />Analyze Resume</>}
              </button>
            </form>
          </div>
        </div>

        {/* Results */}
        <div className="col-md-7">
          {loading ? (
            <div className="text-center py-5"><div className="spinner-border" style={{ color: "#4f46e5" }} /></div>
          ) : resume ? (
            <div className="card-panel">
              <h5><i className="fa-solid fa-list-check me-2 text-success" />Extracted Skills</h5>
              <p className="text-muted small mb-3">
                From: <strong>{resume.original_filename}</strong> &nbsp;·&nbsp;
                Uploaded: {new Date(resume.uploaded_at).toLocaleDateString()}
              </p>

              {resume.extracted_skills.length > 0 ? (
                <>
                  <p className="fw-semibold mb-2">{resume.extracted_skills.length} skills found:</p>
                  <div>
                    {resume.extracted_skills.map((s) => (
                      <span key={s} className="skill-tag present">{s}</span>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-muted">No recognisable skills found in the resume. Try a more detailed PDF.</p>
              )}
            </div>
          ) : (
            <div className="card-panel text-center py-5">
              <i className="fa-solid fa-file-circle-question fa-3x mb-3" style={{ color: "#e2e8f0" }} />
              <p className="text-muted">Upload your resume to extract skills automatically.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
