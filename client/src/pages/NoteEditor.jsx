import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Clock3, Download, FileText, Image, Save, Share2, Trash2, Undo2, Users, X } from 'lucide-react';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export default function NoteEditor() {
  const { noteId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [note, setNote] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [saveState, setSaveState] = useState('Loading note...');
  const [error, setError] = useState('');
  const [showShare, setShowShare] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  const [permission, setPermission] = useState('view');
  const [busy, setBusy] = useState(false);
  const [undoCount, setUndoCount] = useState(0);
  const fileRef = useRef(null);
  const loadedRef = useRef(false);
  const savedRef = useRef({ title: '', content: '', tagsText: '' });
  const undoRef = useRef([]);
  const timerRef = useRef(null);

  async function load() {
    try {
      const { data } = await api.get(`/notes/${noteId}`);
      const snapshot = { title: data.note.title || '', content: data.note.content || '', tagsText: (data.note.tags || []).join(', ') };
      setNote(data.note); setTitle(snapshot.title); setContent(snapshot.content); setTagsText(snapshot.tagsText);
      savedRef.current = snapshot; undoRef.current = []; setUndoCount(0);
      loadedRef.current = true; setSaveState('All changes saved');
    } catch (err) { setError(getErrorMessage(err)); setSaveState('Unable to load note'); }
  }
  useEffect(() => { loadedRef.current = false; load(); }, [noteId]);

  function isSameAsSaved(snapshot) {
    const saved = savedRef.current;
    return snapshot.title === saved.title && snapshot.content === saved.content && snapshot.tagsText === saved.tagsText;
  }

  // Saves a snapshot. When record is true, the previous saved version is kept so Undo can restore it.
  async function persist(snapshot, { record }) {
    clearTimeout(timerRef.current);
    if (isSameAsSaved(snapshot)) { setSaveState('All changes saved'); return; }
    const previous = savedRef.current;
    setSaveState('Saving...');
    if (record) { undoRef.current = [...undoRef.current.slice(-49), previous]; setUndoCount(undoRef.current.length); }
    try {
      const tags = snapshot.tagsText.split(',').map(item => item.trim()).filter(Boolean);
      const { data } = await api.patch(`/notes/${noteId}`, { title: snapshot.title, content: snapshot.content, tags });
      savedRef.current = snapshot;
      setNote(current => ({ ...current, ...data.note })); setSaveState('All changes saved');
    } catch (err) {
      if (record) { undoRef.current = undoRef.current.slice(0, -1); setUndoCount(undoRef.current.length); }
      setSaveState('Save failed'); setError(getErrorMessage(err));
    }
  }

  // Autosave after the user pauses typing.
  useEffect(() => {
    if (!loadedRef.current || !note) return undefined;
    const snapshot = { title, content, tagsText };
    if (isSameAsSaved(snapshot)) return undefined;
    setSaveState('Saving...');
    timerRef.current = setTimeout(() => persist(snapshot, { record: true }), 850);
    return () => clearTimeout(timerRef.current);
  }, [title, content, tagsText]);

  const isOwner = note && String(note.owner?._id || note.owner) === String(user?.id || user?._id);
  const myShare = note?.shares?.find(item => String(item.user?._id || item.user) === String(user?.id || user?._id));
  const canEdit = isOwner || myShare?.permission === 'edit';
  const courseId = note?.course?._id || note?.course;

  function saveNow() {
    if (!canEdit) return;
    persist({ title, content, tagsText }, { record: true });
  }

  function undo() {
    const previous = undoRef.current[undoRef.current.length - 1];
    if (!previous) return;
    undoRef.current = undoRef.current.slice(0, -1); setUndoCount(undoRef.current.length);
    setTitle(previous.title); setContent(previous.content); setTagsText(previous.tagsText);
    persist(previous, { record: false });
  }

  // Ctrl+S (or Cmd+S on Mac) saves immediately.
  useEffect(() => {
    function onKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        if (canEdit) persist({ title, content, tagsText }, { record: true });
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [title, content, tagsText, canEdit]);

  async function deleteNote() {
    if (!window.confirm('Delete this note permanently? This cannot be undone.')) return;
    clearTimeout(timerRef.current);
    setBusy(true); setError('');
    try {
      await api.delete(`/notes/${noteId}`);
      navigate(courseId ? `/courses/${courseId}` : '/', { replace: true });
    } catch (err) { setError(getErrorMessage(err)); setBusy(false); }
  }

  async function uploadFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const form = new FormData(); form.append('file', file); setBusy(true); setError('');
    try { const { data } = await api.post(`/notes/${noteId}/attachments`, form, { headers: { 'Content-Type': 'multipart/form-data' } }); setNote(data.note); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); event.target.value = ''; }
  }
  async function openAttachment(attachment) {
    try {
      const response = await api.get(`/notes/${noteId}/attachments/${attachment.filename}`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data); window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) { setError(getErrorMessage(err)); }
  }
  async function removeAttachment(attachmentId) {
    try { const { data } = await api.delete(`/notes/${noteId}/attachments/${attachmentId}`); setNote(data.note); }
    catch (err) { setError(getErrorMessage(err)); }
  }
  async function shareNote(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { const { data } = await api.post(`/notes/${noteId}/share`, { email: shareEmail, permission }); setNote(data.note); setShareEmail(''); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }
  async function removeShare(userId) {
    try { const { data } = await api.delete(`/notes/${noteId}/share/${userId}`); setNote(data.note); }
    catch (err) { setError(getErrorMessage(err)); }
  }
  function exportPDF() { window.print(); }

  if (!note && !error) return <div className="page-loading">Loading note...</div>;
  if (!note) return <div className="course-page"><div className="alert error-alert">{error}</div><Link to="/" className="back-link"><ArrowLeft size={16} /> Back to overview</Link></div>;

  return <div className="editor-page">
    <div className="editor-topline no-print"><Link to={isOwner ? `/courses/${courseId}` : '/'} className="back-link"><ArrowLeft size={16} /> {isOwner ? (note.course?.name || 'Course notebook') : 'Back to overview'}</Link><div className={`save-indicator ${saveState === 'Save failed' ? 'save-error' : ''}`}><span className="save-dot" />{saveState}</div></div>
    {error && <div className="alert error-alert no-print">{error}<button onClick={() => setError('')}><X size={15} /></button></div>}
    <div className="editor-layout">
      <section className="editor-main">
        <div className="editor-heading"><p className="eyebrow">{note.course?.semester || 'STUDY NOTE'} / {note.course?.name || 'NOTE'}</p><input className="note-title-input" value={title} onChange={e => setTitle(e.target.value)} disabled={!canEdit} placeholder="Untitled note" /><div className="editor-meta"><span><Clock3 size={14} /> Updated {new Date(note.updatedAt).toLocaleString()}</span>{!isOwner && <span className="shared-tag">Shared with you · {myShare?.permission}</span>}</div></div>
        <div className="editor-toolbar no-print"><span>NOTE CONTENT</span><div>
          <button className="tool-button" onClick={undo} disabled={!canEdit || undoCount === 0} title="Undo last change"><Undo2 size={15} /> Undo</button>
          <button className="tool-button" onClick={saveNow} disabled={!canEdit || busy} title="Save now (Ctrl+S)"><Save size={15} /> Save</button>
          <button className="tool-button" onClick={() => fileRef.current?.click()} disabled={!canEdit || busy}><Image size={15} /> Attach file</button>
          <button className="tool-button" onClick={exportPDF}><Download size={15} /> Export PDF</button>
          {isOwner && <button className="tool-button" onClick={deleteNote} disabled={busy} title="Delete note" style={{ color: '#d16e60', background: '#fff0ed' }}><Trash2 size={15} /> Delete</button>}
        </div><input ref={fileRef} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" hidden onChange={uploadFile} /></div>
        <textarea className="note-content-input" value={content} onChange={e => setContent(e.target.value)} disabled={!canEdit} placeholder="Start writing your lecture notes here. You can write in English, Bangla, or mix both languages." />
        <div className="tags-editor"><label>Tags</label><input value={tagsText} onChange={e => setTagsText(e.target.value)} disabled={!canEdit} placeholder="requirements, week 3, exam preparation" /><small>Separate tags with commas. Search works across Bangla and English text.</small></div>
        <div className="attachments-panel"><div className="attachments-heading"><h3><FileText size={17} /> Lecture materials</h3><span>{note.attachments?.length || 0} files</span></div>
          {note.attachments?.length ? <div className="attachment-list">{note.attachments.map(item => <div className="attachment-row" key={item._id}><span className="attachment-icon">{item.mimeType === 'application/pdf' ? <FileText size={17} /> : <Image size={17} />}</span><button className="attachment-name" onClick={() => openAttachment(item)}>{item.originalName}</button><span className="attachment-size">{(item.size / 1024 / 1024).toFixed(2)} MB</span>{canEdit && <button className="icon-button danger-icon" title="Remove attachment" onClick={() => removeAttachment(item._id)}><Trash2 size={15} /></button>}</div>)}</div> : <p className="muted small-text">Attach lecture PDFs or images to keep your study materials beside your notes.</p>}
        </div>
      </section>
      <aside className="editor-sidebar no-print">
        <div className="side-panel"><div className="panel-title"><Users size={17} /><h3>Collaboration</h3></div><p className="muted small-text">Share this note with classmates and choose what they can do.</p>
          {isOwner ? <button className="secondary-button full-button share-open" onClick={() => setShowShare(true)}><Share2 size={16} /> Manage sharing</button> : <div className="permission-note">You have <strong>{myShare?.permission}</strong> access to this note.</div>}
          {note.shares?.length > 0 && <div className="shared-list">{note.shares.map(item => <div className="shared-person" key={item._id}><div className="mini-avatar">{item.user?.name?.slice(0, 1)?.toUpperCase() || 'U'}</div><div><strong>{item.user?.name || 'Student'}</strong><span>{item.user?.email}</span></div><em>{item.permission}</em>{isOwner && <button className="icon-button" title="Remove access" onClick={() => removeShare(item.user?._id || item.user)}><X size={14} /></button>}</div>)}</div>}
        </div>
        <div className="side-panel"><div className="panel-title"><Check size={17} /><h3>Study tip</h3></div><p className="muted small-text">Use short headings, tags and a consistent course structure to make revision easier.</p></div>
        <div className="editor-help"><strong>Autosave is on</strong><span>Changes are saved after you pause typing. Press Save or Ctrl+S to save immediately, and Undo to revert your last change.</span></div>
      </aside>
    </div>

    {showShare && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowShare(false)}><div className="modal-card">
      <div className="modal-heading"><div><p className="eyebrow">STUDY TOGETHER</p><h2>Share this note</h2></div><button className="icon-button" onClick={() => setShowShare(false)}><X size={19} /></button></div>
      <form onSubmit={shareNote}><label>Classmate's StudyNest email</label><input className="form-input" type="email" value={shareEmail} onChange={e => setShareEmail(e.target.value)} placeholder="classmate@example.com" required /><label>Permission</label><select className="form-input" value={permission} onChange={e => setPermission(e.target.value)}><option value="view">Can view</option><option value="edit">Can edit</option></select><p className="form-hint">The classmate must already have a StudyNest account.</p><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowShare(false)}>Close</button><button className="primary-button" disabled={busy}>{busy ? 'Sharing...' : 'Share note'}</button></div></form>
      {note.shares?.length > 0 && <div className="modal-shares"><strong>People with access</strong>{note.shares.map(item => <div className="modal-share-row" key={item._id}><span>{item.user?.email}</span><span>{item.permission}</span></div>)}</div>}
    </div></div>}
  </div>;
}