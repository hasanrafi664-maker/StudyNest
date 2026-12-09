import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BookOpen, CalendarDays, FileText, LayoutDashboard, LogOut, Plus, Search, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const dropdownStyle = {
  position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, background: '#fff',
  border: '1px solid #e6ebf2', borderRadius: 10, boxShadow: '0 12px 30px #263d5b1a',
  padding: 6, maxHeight: 360, overflowY: 'auto', zIndex: 30
};
const groupLabelStyle = { fontSize: 9, letterSpacing: 1.4, fontWeight: 700, color: '#9aa6b6', padding: '8px 10px 4px' };
const resultStyle = { display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8, color: '#34435b', cursor: 'pointer' };
const resultTitleStyle = { fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };
const resultMetaStyle = { fontSize: 10, color: '#9aa6b6', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ courses: [], notes: [] });
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const blurTimer = useRef(null);

  function handleLogout() { logout(); navigate('/login'); }

  useEffect(() => {
    const term = query.trim();
    if (!term) { setResults({ courses: [], notes: [] }); setSearching(false); return; }
    let active = true;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const [courseResponse, noteResponse] = await Promise.all([
          api.get('/courses'),
          api.get('/notes', { params: { q: term } })
        ]);
        if (!active) return;
        const lower = term.toLowerCase();
        const courses = (courseResponse.data.courses || []).filter(course =>
          `${course.name} ${course.semester || ''} ${course.description || ''}`.toLowerCase().includes(lower)
        );
        setResults({ courses: courses.slice(0, 5), notes: (noteResponse.data.notes || []).slice(0, 8) });
      } catch {
        if (active) setResults({ courses: [], notes: [] });
      } finally {
        if (active) setSearching(false);
      }
    }, 300);
    return () => { active = false; clearTimeout(timer); };
  }, [query]);

  function openResult(path) {
    setOpen(false);
    setQuery('');
    navigate(path);
  }

  function handleFocus() {
    clearTimeout(blurTimer.current);
    setOpen(true);
  }

  function handleBlur() {
    blurTimer.current = setTimeout(() => setOpen(false), 150);
  }

  const hasTerm = query.trim().length > 0;
  const hasResults = results.courses.length > 0 || results.notes.length > 0;

  return (
    <div className="app-shell">
      <aside className="sidebar no-print">
        <div className="brand"><span className="brand-mark"><BookOpen size={21} /></span><span>StudyNest</span></div>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav">
          <NavLink to="/" end><LayoutDashboard size={18} /> Overview</NavLink>
          <a href="#courses" onClick={event => { event.preventDefault(); navigate('/'); document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' }); }}><BookOpen size={18} /> My courses</a>
          <a href="#deadlines" onClick={event => { event.preventDefault(); navigate('/'); setTimeout(() => document.getElementById('deadlines')?.scrollIntoView({ behavior: 'smooth' }), 80); }}><CalendarDays size={18} /> Deadlines</a>
        </nav>
        <div className="sidebar-tip"><Sparkles size={17} /><strong>Study smarter</strong><p>Keep lectures, tasks and shared notes together in one calm workspace.</p></div>
        <div className="sidebar-user">
          <div className="avatar">{user?.name?.slice(0, 1)?.toUpperCase() || 'S'}</div>
          <div className="user-meta"><strong>{user?.name}</strong><span>{user?.email}</span></div>
          <button className="icon-button" title="Sign out" onClick={handleLogout}><LogOut size={17} /></button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar no-print">
          <div className="topbar-search" style={{ position: 'relative', flex: 1, maxWidth: 480 }}>
            <Search size={16} />
            <input
              type="text"
              value={query}
              onChange={e => { setQuery(e.target.value); setOpen(true); }}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onKeyDown={e => { if (e.key === 'Escape') { setQuery(''); setOpen(false); e.target.blur(); } }}
              placeholder="Search courses and notes"
              style={{ border: 0, outline: 0, background: 'transparent', flex: 1, minWidth: 0, font: 'inherit', fontSize: 12, color: '#34435b' }}
            />
            {open && hasTerm && (
              <div style={dropdownStyle}>
                {searching && !hasResults && <div style={{ padding: 12, fontSize: 11, color: '#9aa6b6' }}>Searching...</div>}
                {!searching && !hasResults && <div style={{ padding: 12, fontSize: 11, color: '#9aa6b6' }}>No courses or notes match "{query.trim()}".</div>}
                {results.courses.length > 0 && <>
                  <div style={groupLabelStyle}>COURSES</div>
                  {results.courses.map(course => (
                    <div key={course._id} style={resultStyle} onMouseDown={e => e.preventDefault()} onClick={() => openResult(`/courses/${course._id}`)}>
                      <span className="course-icon" style={{ width: 28, height: 28, borderRadius: 8 }}><BookOpen size={14} /></span>
                      <div style={{ minWidth: 0 }}>
                        <div style={resultTitleStyle}>{course.name}</div>
                        <div style={resultMetaStyle}>{course.semester}</div>
                      </div>
                    </div>
                  ))}
                </>}
                {results.notes.length > 0 && <>
                  <div style={groupLabelStyle}>NOTES</div>
                  {results.notes.map(note => (
                    <div key={note._id} style={resultStyle} onMouseDown={e => e.preventDefault()} onClick={() => openResult(`/notes/${note._id}`)}>
                      <span className="note-file-icon" style={{ width: 28, height: 28, borderRadius: 8 }}><FileText size={14} /></span>
                      <div style={{ minWidth: 0 }}>
                        <div style={resultTitleStyle}>{note.title || 'Untitled note'}</div>
                        <div style={resultMetaStyle}>{note.course?.name || 'No course'}</div>
                      </div>
                    </div>
                  ))}
                </>}
              </div>
            )}
          </div>
          <div className="topbar-right"><span className="status-dot" /> Workspace ready <button className="top-add" onClick={() => navigate('/')}><Plus size={16} /> New</button></div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}