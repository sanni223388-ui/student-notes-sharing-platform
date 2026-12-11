import { useRef, useState } from "react";
import { UploadCloud, FileText, X, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Upload() {
  const { user } = useAuth(); const navigate = useNavigate(); const inputRef = useRef();
  const [file, setFile] = useState(null); const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", subject: "", description: "", semester: user?.semester || "", department: user?.department || "" });
  const choose = f => { if (f) { setFile(f); setError(""); } };
  const submit = async e => {
    e.preventDefault(); setError("");
    if (!file) return setError("Please select a file to upload.");
    const data = new FormData(); Object.entries(form).forEach(([k,v])=>data.append(k,v)); data.append("file",file);
    setBusy(true);
    try { await api.post("/notes",data,{headers:{"Content-Type":"multipart/form-data"}}); navigate("/my-uploads"); }
    catch (e) { setError(e.response?.data?.message || "Upload failed. Please try again."); }
    finally { setBusy(false); }
  };
  return <div className="page-stack narrow-page"><section className="page-title-row"><div><span className="eyebrow">GIVE KNOWLEDGE, GAIN KNOWLEDGE</span><h1>Share your notes</h1><p className="muted">Help someone understand a topic a little better.</p></div></section>
    <form className="panel upload-form" onSubmit={submit}><div className="panel-heading"><div className="panel-icon"><UploadCloud/></div><div><h2>Upload study material</h2><p className="muted">Add details so other students can find your resource.</p></div></div>
      <div className={`drop-zone ${drag ? "dragging" : ""}`} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);choose(e.dataTransfer.files[0])}} onClick={()=>inputRef.current?.click()} role="button" tabIndex="0" onKeyDown={e=>e.key==="Enter"&&inputRef.current?.click()}>
        <input ref={inputRef} type="file" hidden accept=".pdf,.doc,.docx,.ppt,.pptx" onChange={e=>choose(e.target.files[0])}/>
        {file ? <><div className="file-icon large"><FileText/></div><b>{file.name}</b><small>{(file.size/1024/1024).toFixed(2)} MB</small><button type="button" className="remove-file" onClick={e=>{e.stopPropagation();setFile(null)}}><X size={15}/> Remove</button></> : <><div className="upload-cloud-icon"><UploadCloud size={27}/></div><b>Drop your file here, or <span>browse</span></b><small>PDF, DOC, DOCX, PPT or PPTX · Max 15 MB</small></>}
      </div>
      <div className="form-grid"><label>Note title *<input className="plain-input" required maxLength="120" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Data Structures — Unit 1"/></label><label>Subject *<select className="plain-input" required value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}><option value="">Select subject</option>{["Computer Science","Mathematics","Physics","Chemistry","English","Electronics","Other"].map(x=><option key={x}>{x}</option>)}</select></label><label>Semester *<select className="plain-input" required value={form.semester} onChange={e=>setForm({...form,semester:e.target.value})}><option value="">Select semester</option>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{`Semester ${n}`}</option>)}</select></label><label>Department<input className="plain-input" value={form.department} onChange={e=>setForm({...form,department:e.target.value})} placeholder="e.g. Computer Science"/></label></div>
      <label>Description<textarea className="plain-input textarea" rows="4" maxLength="1000" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="What topics do these notes cover?"/></label>
      {error && <div className="alert-error">{error}</div>}
      <div className="form-footer"><span className="muted"><CheckCircle2 size={15}/> Share only material you have permission to distribute.</span><button className="button button-primary" disabled={busy}>{busy ? "Uploading…" : "Publish notes"}<UploadCloud size={17}/></button></div>
    </form>
  </div>;
}
