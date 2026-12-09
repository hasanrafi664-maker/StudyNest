import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, Plus, Search, Tag, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Course() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [notes, setNotes] = useState([]);
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('');
  const [updatedFrom, setUpdatedFrom] = useState('');
  const [updatedTo, setUpdatedTo] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const [courseResponse, notesResponse] = await Promise.all([api.get(`/courses/${courseId}`), api.get('/notes', { params: { courseId, q: query || undefined, tag: tag || undefined, updatedFrom: updatedFrom || undefined, updatedTo: updatedTo || undefined } })]);
      setCourse(courseResponse.data.course); setNotes(notesResponse.data.notes);
    } catch (err) { setError(getErrorMessage(err)); }
  }
  useEffect(() => { load(); }, [courseId, query, tag, updatedFrom, updatedTo]);

  async function createNote() {
    setBusy(true); setError('');
    try { const response = await api.post('/notes', { courseId, title: 'Untitled note' }); navigate(`/notes/${response.data.note._id}`); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }

  function isOwner(note) {
    return String(note.owner?._id || note.owner) === String(user?.id || user?._id);
  }

  async function deleteNote(note) {
    if (!window.confirm(`Delete "${note.title || 'Untitled note'}" permanently? This cannot be undone.`)) return;
    setError('');
    try {
      await api.delete(`/notes/${note._id}`);
      setNotes(current => current.filter(item => item._id !== note._id));
    } catch (err) { setError(getErrorMessage(err)); }
  }

  if (!course && !error) return <div className="page-loading">Loading course...</div>;
  return <div className="course-page">
    <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to overview</Link>
    <div className="course-hero"><div><p className="eyebrow">{course?.semester || 'COURSE NOTEBOOK'}</p><h1>{course?.name || 'Course'}</h1><p>{course?.description || 'Your lectures, ideas and study resources in one place.'}</p></div><button className="primary-button" onClick={createNote} disabled={busy}><Plus size={17} /> {busy ? 'Creating...' : 'New note'}</button></div>
    {error && <div className="alert error-alert">{error}</div>}
    <div className="notes-toolbar"><div className="search-field"><Search size={17} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search notes in Bangla or English..." /></div><div className="filter-field"><Tag size={16} /><input value={tag} onChange={e => setTag(e.target.value)} placeholder="Filter by tag" /></div><div className="date-filter"><label>Updated from</label><input type="date" value={updatedFrom} onChange={e => setUpdatedFrom(e.target.value)} /></div><div className="date-filter"><label>To</label><input type="date" value={updatedTo} onChange={e => setUpdatedTo(e.target.value)} /></div></div>
    <div className="notes-count">{notes.length} {notes.length === 1 ? 'note' : 'notes'} in this notebook</div>
    {notes.length === 0 ? <div className="empty-state"><div className="empty-icon"><FileText size={25} /></div><h3>No notes found</h3><p>Create your first note or adjust your search and tag filters.</p><button className="primary-button" onClick={createNote}><Plus size={16} /> Create a note</button></div> :
      <div className="notes-grid">{notes.map(note => <div className="note-card-wrap" key={note._id} style={{ position: 'relative' }}>
        <Link to={`/notes/${note._id}`} className="note-card">
          <div className="note-card-head"><span className="note-file-icon"><FileText size={18} /></span><span className="note-updated">{new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></div>
          <h3>{note.title || 'Untitled note'}</h3><p>{(note.content || 'Start writing your lecture notes...').replace(/\s+/g, ' ').slice(0, 125)}</p>
          <div className="note-tags">{(note.tags || []).slice(0, 3).map(item => <span key={item}>{item}</span>)}{note.shares?.length > 0 && <span className="shared-tag">Shared</span>}</div>
        </Link>
        {isOwner(note) && <button className="icon-button danger-icon" title="Delete note" onClick={() => deleteNote(note)} style={{ position: 'absolute', right: 10, bottom: 10 }}><Trash2 size={15} /></button>}
      </div>)}</div>}
  </div>;
}