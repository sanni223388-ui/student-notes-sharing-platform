import { useState } from "react";
import { UserRound, Save } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form,setForm]=useState({name:user.name,department:user.department||"",semester:user.semester||""});
  const [message,setMessage]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setBusy(true);setMessage("");setError("");try{const {data}=await api.patch("/auth/me",form);updateUser(data.user);setMessage("Your profile has been updated.");}catch(e){setError(e.response?.data?.message||"Could not update profile.");}finally{setBusy(false);}};
  return <div className="page-stack narrow-page"><section className="page-title-row"><div><span className="eyebrow">YOUR ACCOUNT</span><h1>My profile</h1><p className="muted">Manage the details connected to your student account.</p></div></section><form className="panel profile-panel" onSubmit={submit}><div className="profile-hero"><div className="profile-avatar">{user.name[0]?.toUpperCase()}</div><div><h2>{user.name}</h2><p>{user.email}</p><span className="tag">{user.role}</span></div></div><div className="form-divider"/><label>Full name<input className="plain-input" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Email address<input className="plain-input" value={user.email} disabled/></label><div className="form-grid"><label>Department<input className="plain-input" value={form.department} onChange={e=>setForm({...form,department:e.target.value})}/></label><label>Semester<input className="plain-input" value={form.semester} onChange={e=>setForm({...form,semester:e.target.value})}/></label></div>{message&&<div className="alert-success">{message}</div>}{error&&<div className="alert-error">{error}</div>}<button className="button button-primary" disabled={busy}><Save size={16}/>{busy?"Saving…":"Save changes"}</button></form></div>;
}
