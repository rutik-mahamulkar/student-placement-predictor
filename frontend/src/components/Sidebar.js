import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const studentLinks = [
  { to: "/dashboard", icon: "fa-gauge", label: "Dashboard" },
  { to: "/profile", icon: "fa-user", label: "My Profile" },
  { to: "/predict", icon: "fa-brain", label: "Predict Placement" },
  { to: "/history", icon: "fa-clock-rotate-left", label: "Prediction History" },
  { to: "/resume", icon: "fa-file-pdf", label: "Resume Analyzer" },
  { to: "/skill-gap", icon: "fa-chart-bar", label: "Skill Gap Analysis" },
  { to: "/job-match", icon: "fa-briefcase", label: "Job Role Matcher" },
];

const adminLinks = [
  { to: "/admin", icon: "fa-gauge", label: "Admin Dashboard" },
  { to: "/admin/analytics", icon: "fa-chart-pie", label: "Analytics" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === "admin" ? adminLinks : studentLinks;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h4>
          <i className="fa-solid fa-graduation-cap me-2" />
          Place<span>AI</span>
        </h4>
        <small style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.75rem" }}>
          {user?.role === "admin" ? "Admin Panel" : "Student Portal"}
        </small>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-title">Navigation</div>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/dashboard" || link.to === "/admin"}
            className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
          >
            <i className={`fa-solid ${link.icon}`} />
            {link.label}
          </NavLink>
        ))}

        <div className="nav-section-title" style={{ marginTop: "1rem" }}>Account</div>
        <button
          onClick={handleLogout}
          className="sidebar-link w-100 border-0 bg-transparent text-start"
          style={{ cursor: "pointer" }}
        >
          <i className="fa-solid fa-right-from-bracket" />
          Logout
        </button>
      </nav>
    </aside>
  );
}
