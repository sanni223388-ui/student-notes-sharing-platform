import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, ArrowRight, Mail, Lock, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Auth({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", department: "", semester: "" });
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setError(""); setBusy(true);
    try { const user = isRegister ? await register(form) : await login({ email: form.email, password: form.password }); navigate(user.role === "admin" ? "/admin" : "/dashboard"); }
    catch (err) { setError(err.response?.data?.message || "Unable to continue. Check your connection."); }
    finally { setBusy(false); }
  };
  return <div className="auth-page"><div className="auth-decoration"><div className="auth-orb orb-one"/><div className="auth-orb orb-two"/><div className="auth-brand"><span className="brand-mark"><BookOpen/></span><span>NoteNest</span></div><div className="auth-message"><span className="eyebrow light">YOUR CAMPUS KNOWLEDGE HUB</span><h1>Good notes.<br/><em>Better futures.</em></h1><p>A community where students help students learn, one shared page at a time.</p><div className="auth-stats"><div><b>Share</b><small>what you know</small></div><div><b>Discover</b><small>new perspectives</small></div><div><b>Grow</b><small>together</small></div></div></div><div className="auth-footer">A little knowledge shared goes a long way.</div></div>
    <div className="auth-form-side"><form className="auth-card" onSubmit={submit}><span className="eyebrow">{isRegister ? "GET STARTED" : "WELCOME BACK"}</span><h2>{isRegister ? "Create your account" : "Sign in to NoteNest"}</h2><p className="muted">{isRegister ? "Join your campus learning community." : "Your notes and study space are waiting."}</p>
      {error && <div className="alert-error">{error}</div>}
      {isRegister && <label>Full name<div className="input-wrap"><UserRound size={17}/><input name="name" value={form.name} onChange={change} placeholder="Your name" required maxLength="80"/></div></label>}
      <label>Email address<div className="input-wrap"><Mail size={17}/><input name="email" type="email" value={form.email} onChange={change} placeholder="you@college.edu" required/></div></label>
      <label>Password<div className="input-wrap"><Lock size={17}/><input name="password" type="password" value={form.password} onChange={change} placeholder="At least 8 characters" required minLength="8"/></div></label>
      {isRegister && <div className="form-grid"><label>Department<input className="plain-input" name="department" value={form.department} onChange={change} placeholder="e.g. Computer Science"/></label><label>Semester<select className="plain-input" name="semester" value={form.semester} onChange={change}><option value="">Choose</option>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{`Semester ${n}`}</option>)}</select></label></div>}
      <button className="button button-primary full-button" disabled={busy}>{busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}<ArrowRight size={17}/></button>
      <p className="auth-switch">{isRegister ? "Already have an account?" : "New to NoteNest?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
    </form></div></div>;
}
