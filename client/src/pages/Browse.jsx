import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, BookOpen } from "lucide-react";
import api from "../api";
import NoteCard from "../components/NoteCard";

export default function Browse({ mine = false }) {
  const [notes, setNotes] = useState([]); const [search, setSearch] = useState("");
  const [subject, setSubject] = useState(""); const [semester, setSemester] = useState("");
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const load = async () => {
    setLoading(true); setError("");
    try { const { data } = await api.get(`/notes?${new URLSearchParams({ search, subject, semester, ...(mine ? { mine: "true" } : {}) })}`); setNotes(data.notes); }
    catch (e) { setError(e.response?.data?.message || "Could not load notes."); }
    finally { setLoading(false); }
  };
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [search, subject, semester, mine]);
  return <div className="page-stack">
    <section className="page-title-row"><div><span className="eyebrow">{mine ? "YOUR CONTRIBUTIONS" : "THE KNOWLEDGE LIBRARY"}</span><h1>{mine ? "My uploads" : "Browse notes"}</h1><p className="muted">{mine ? "Keep track of the resources you have shared." : "Find study materials shared by your student community."}</p></div><span className="result-pill"><BookOpen size={15}/>{notes.length} resources</span></section>
    <section className="filter-panel"><div className="search-field"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by title, subject or keyword…"/></div><div className="filter-select"><SlidersHorizontal size={16}/><select value={subject} onChange={e=>setSubject(e.target.value)}><option value="">All subjects</option>{["Computer Science","Mathematics","Physics","Chemistry","English","Electronics","Other"].map(x=><option key={x}>{x}</option>)}</select></div><div className="filter-select"><select value={semester} onChange={e=>setSemester(e.target.value)}><option value="">All semesters</option>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{`Semester ${n}`}</option>)}</select></div></section>
    {error && <div className="alert-error">{error}</div>}
    {loading ? <div className="loading-screen">Finding useful notes…</div> : notes.length ? <div className="notes-grid">{notes.map(n=><NoteCard key={n._id} note={n} onDelete={id=>setNotes(notes.filter(x=>x._id!==id))}/>)}</div> : <div className="empty-state"><BookOpen size={30}/><h3>No notes found</h3><p>Try changing your search or filters, or upload a resource for others.</p></div>}
  </div>;
}
