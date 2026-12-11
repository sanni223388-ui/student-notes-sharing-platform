import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, Download, FileUp, Search, Sparkles, TrendingUp } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import NoteCard from "../components/NoteCard";

export default function Dashboard() {
  const { user } = useAuth(); const [notes, setNotes] = useState([]); const [mine, setMine] = useState([]);
  useEffect(() => { api.get("/notes").then(r => setNotes(r.data.notes)).catch(() => {}); api.get("/notes?mine=true").then(r => setMine(r.data.notes)).catch(() => {}); }, []);
  const totalDownloads = notes.reduce((n, x) => n + (x.downloads || 0), 0);
  return <div className="page-stack">
    <section className="welcome-banner"><div><span className="eyebrow light"><Sparkles size={13}/> YOUR LEARNING SPACE</span><h1>Hello, {user?.name?.split(" ")[0]} <span>✦</span></h1><p>Ready to learn something new today? Explore notes shared by your campus community.</p><div className="welcome-actions"><Link to="/browse" className="button button-white">Explore notes <ArrowUpRight size={16}/></Link><Link to="/upload" className="banner-link"><FileUp size={16}/> Share your notes</Link></div></div><div className="banner-art"><div className="art-sheet sheet-back"/><div className="art-sheet sheet-front"><div className="sheet-lines"/><div className="sheet-lines short"/><div className="sheet-highlight"/></div><div className="art-spark">✦</div></div></section>
    <section className="stats-grid"><div className="stat-card"><span className="stat-icon purple"><BookOpen/></span><div><small>Available notes</small><strong>{notes.length}</strong><span className="stat-caption">Shared by students</span></div></div><div className="stat-card"><span className="stat-icon peach"><Download/></span><div><small>Community downloads</small><strong>{totalDownloads}</strong><span className="stat-caption">Knowledge in motion</span></div></div><div className="stat-card"><span className="stat-icon mint"><FileUp/></span><div><small>Your uploads</small><strong>{mine.length}</strong><span className="stat-caption">Your shared resources</span></div></div></section>
    <section className="section-heading"><div><span className="eyebrow">FRESH FROM THE COMMUNITY</span><h2>Recently shared notes</h2><p className="muted">Discover what other students are learning.</p></div><Link to="/browse" className="text-link">View all notes <ArrowUpRight size={16}/></Link></section>
    {notes.length ? <div className="notes-grid">{notes.slice(0,3).map(n=><NoteCard key={n._id} note={n} onDelete={id=>setNotes(notes.filter(x=>x._id!==id))}/>)}</div> : <div className="empty-state"><BookOpen size={30}/><h3>Your notes hub is ready</h3><p>Be the first to share a useful study resource.</p><Link className="button button-primary" to="/upload">Upload first note</Link></div>}
  </div>;
}
