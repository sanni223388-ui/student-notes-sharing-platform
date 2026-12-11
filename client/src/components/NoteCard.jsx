import { FileText, Download, Trash2, CalendarDays, UserRound, BookOpen } from "lucide-react";
import { useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function NoteCard({ note, onDelete }) {
  const [busy, setBusy] = useState(false);
  const { user } = useAuth();
  const canDelete = user && (user.role === "admin" || note.uploadedBy?._id === user.id || note.uploadedBy?._id === user._id);
  const download = async () => {
    try {
      setBusy(true);
      const response = await api.get(`/notes/${note._id}/download`, { responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      const a = document.createElement("a"); a.href = url; a.download = note.originalName || "study-notes"; a.click();
      URL.revokeObjectURL(url);
    } catch { alert("Unable to download this file. Please try again."); }
    finally { setBusy(false); }
  };
  const remove = async () => {
    if (!confirm("Delete this note permanently?")) return;
    try { await api.delete(`/notes/${note._id}`); onDelete?.(note._id); }
    catch (e) { alert(e.response?.data?.message || "Could not delete note."); }
  };
  return <article className="note-card">
    <div className="note-card-top"><div className="file-icon"><FileText size={23}/></div><span className="file-type">{note.originalName?.split(".").pop()?.toUpperCase()}</span></div>
    <h3>{note.title}</h3><p className="note-description">{note.description || "Shared study material for your learning journey."}</p>
    <div className="tag-row"><span className="tag">{note.subject}</span><span className="tag soft">{note.semester}</span></div>
    <div className="note-meta"><span><UserRound size={13}/>{note.uploadedBy?.name || "Student"}</span><span><CalendarDays size={13}/>{new Date(note.createdAt).toLocaleDateString()}</span></div>
    <div className="note-card-footer"><span className="download-count"><Download size={14}/>{note.downloads || 0} downloads</span><div className="card-actions"><button className="button button-primary button-small" onClick={download} disabled={busy}><Download size={14}/>{busy ? "Loading" : "Download"}</button>{canDelete && <button className="icon-button danger-icon" title="Delete note" onClick={remove}><Trash2 size={16}/></button>}</div></div>
  </article>;
}
