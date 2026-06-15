import React from "react";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ title }) {
  const { user } = useAuth();
  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <header className="top-navbar">
      <span className="navbar-title">{title}</span>
      <div className="navbar-user">
        <span>{user?.name}</span>
        <div className="avatar">{initials}</div>
      </div>
    </header>
  );
}
