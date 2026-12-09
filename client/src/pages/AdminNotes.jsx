import { useEffect, useState } from 'react';
import { FileText, RefreshCw, Search } from 'lucide-react';
import api, { getErrorMessage } from '../api';

export default function AdminNotes() {
  const [notes,setNotes]=useState([]); const [query,setQuery]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(true);
  async function load(){setBusy(true);setError('');try{const response=await api.get('/admin/notes');setNotes(response.data.notes);}catch(err){setError(getErrorMessage(err));}finally{setBusy(false);}}
  useEffect(()=>{load();},[]);
  const filtered=notes.filter(note=>`${note.title} ${note.owner?.name} ${note.owner?.email} ${note.course?.name}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="admin-dashboard-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">LEARNING LIBRARY</p><h1>All Notes</h1><p>Monitor students' notes and their owners.</p></div><button className="admin-outline-button" onClick={load} disabled={busy}><RefreshCw size={15}/> Refresh</button></div>{error&&<div className="alert error-alert">{error}</div>}
    <section className="admin-panel admin-table-panel"><div className="admin-table-toolbar"><div className="admin-search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search notes, courses or students"/></div><span className="admin-count-pill">{notes.length} notes</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Note title</th><th>Course</th><th>Owner</th><th>Last updated</th></tr></thead><tbody>{busy?<tr><td colSpan="4" className="admin-table-empty">Loading...</td></tr>:filtered.length?filtered.map(note=><tr key={note._id}><td><div className="admin-table-person"><span className="admin-course-mini note"><FileText size={16}/></span><strong>{note.title||'Untitled note'}</strong></div></td><td>{note.course?.name||'—'}</td><td><div className="admin-owner-cell"><strong>{note.owner?.name||'Unknown'}</strong><small>{note.owner?.email||''}</small></div></td><td>{new Date(note.updatedAt).toLocaleDateString()}</td></tr>):<tr><td colSpan="4" className="admin-table-empty">No notes found.</td></tr>}</tbody></table></div><div className="admin-table-foot">Students' private note content is not shown in this list.</div></section>
  </div>;
}