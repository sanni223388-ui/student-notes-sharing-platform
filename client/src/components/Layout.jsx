import { NavLink, Link, useNavigate } from "react-router-dom";
import { BookOpen, LayoutDashboard, Upload, Library, UserRound, LogOut, ShieldCheck, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const leave = () => { logout(); navigate("/login"); setOpen(false); };
  const links = [
    ["/dashboard", "Dashboard", LayoutDashboard],
    ["/browse", "Browse notes", Library],
    ["/upload", "Upload notes", Upload],
    ["/my-uploads", "My uploads", BookOpen],
    ["/profile", "My profile", UserRound],
    ...(user?.role === "admin" ? [["/admin", "Admin panel", ShieldCheck]] : [])
  ];
  return <div className="app-shell">
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <Link to="/dashboard" className="brand"><span className="brand-mark"><BookOpen size={22}/></span><span>NoteNest<small>LEARN · SHARE · GROW</small></span></Link>
      <div className="side-label">WORKSPACE</div>
      <nav>{links.map(([to, label, Icon]) => <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({isActive}) => `nav-link ${isActive ? "active" : ""}`}><Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="user-mini"><div className="avatar">{user?.name?.[0]?.toUpperCase()}</div><div className="user-mini-text"><b>{user?.name}</b><small>{user?.role === "admin" ? "Administrator" : "Student"}</small></div><button className="icon-button" title="Log out" onClick={leave}><LogOut size={17}/></button></div></div>
    </aside>
    {open && <button className="mobile-scrim" onClick={() => setOpen(false)} aria-label="Close menu"/>}
    <main className="main-area"><header className="topbar"><button className="icon-button mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button><div className="breadcrumb">Student workspace <span>/</span> <b>Notes hub</b></div><div className="top-user"><span className="online-dot"/><span>{user?.name}</span><div className="avatar small">{user?.name?.[0]?.toUpperCase()}</div></div></header><div className="page-content">{children}</div></main>
  </div>;
}
