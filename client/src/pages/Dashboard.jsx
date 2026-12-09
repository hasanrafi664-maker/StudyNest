import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, CalendarClock, CheckCircle2, Circle, Clock3, FileText, Plus, Users, X } from 'lucide-react';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}
function dueLabel(task) {
  const date = new Date(task.dueDate);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const due = new Date(date); due.setHours(0, 0, 0, 0);
  if (task.completed) return 'Completed';
  if (due < today) return 'Overdue';
  if (due.getTime() === today.getTime()) return 'Due today';
  return 'Upcoming';
}

export default function Dashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notesCount, setNotesCount] = useState(0);
  const [sharedNotes, setSharedNotes] = useState([]);
  const [showCourse, setShowCourse] = useState(false);
  const [showTask, setShowTask] = useState(false);
  const [courseForm, setCourseForm] = useState({ name: '', semester: 'Fall 2026', description: '' });
  const [taskForm, setTaskForm] = useState({ title: '', courseId: '', dueDate: '', kind: 'assignment' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const [courseResponse, taskResponse, noteResponse] = await Promise.all([api.get('/courses'), api.get('/tasks'), api.get('/notes')]);
      setCourses(courseResponse.data.courses); setTasks(taskResponse.data.tasks); setNotesCount(noteResponse.data.notes.length);
      setSharedNotes(noteResponse.data.notes.filter(note => String(note.owner?._id || note.owner) !== String(user?.id || user?._id)));
    } catch (err) { setError(getErrorMessage(err)); }
  }
  useEffect(() => { load(); }, []);

  async function createCourse(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { await api.post('/courses', courseForm); setCourseForm({ name: '', semester: 'Fall 2026', description: '' }); setShowCourse(false); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }
  async function createTask(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { await api.post('/tasks', taskForm); setTaskForm({ title: '', courseId: '', dueDate: '', kind: 'assignment' }); setShowTask(false); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }
  async function toggleTask(task) {
    try { await api.patch(`/tasks/${task._id}`, { completed: !task.completed }); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
  }

  const openTasks = tasks.filter(task => !task.completed);
  const completedTasks = tasks.filter(task => task.completed);

  function renderTask(task) {
    return <div className={`task-row ${task.completed ? 'task-complete' : ''}`} key={task._id}>
      <button className="task-check" title={task.completed ? 'Mark as open' : 'Mark complete'} onClick={() => toggleTask(task)}>{task.completed ? <CheckCircle2 size={21} /> : <Circle size={21} />}</button>
      <div className="task-main"><strong>{task.title}</strong><span>{task.course?.name || 'Course'} · {task.kind}</span></div>
      <span className={`due-pill due-${dueLabel(task).toLowerCase().replace(' ', '-')}`}>{dueLabel(task)}</span>
      <span className="task-date">{formatDate(task.dueDate)}</span>
    </div>;
  }

  return (
    <div className="dashboard-page">
      <section className="welcome-row">
        <div><p className="eyebrow">YOUR LEARNING OVERVIEW</p><h1>Good to see you, {user?.name?.split(' ')[0] || 'student'} <span className="wave">✦</span></h1><p className="muted">A little progress every day adds up. Here's your study space.</p></div>
        <button className="primary-button" onClick={() => setShowCourse(true)}><Plus size={17} /> Add a course</button>
      </section>
      {error && <div className="alert error-alert page-alert">{error}<button onClick={() => setError('')}><X size={15} /></button></div>}
      <section className="stats-grid">
        <div className="stat-card"><span className="stat-icon blue"><BookOpen size={19} /></span><div><span className="stat-label">My courses</span><strong>{courses.length}</strong><small>Organized learning spaces</small></div></div>
        <div className="stat-card"><span className="stat-icon yellow"><FileText size={19} /></span><div><span className="stat-label">Accessible notes</span><strong>{notesCount}</strong><small>Created or shared with you</small></div></div>
        <div className="stat-card"><span className="stat-icon coral"><CalendarClock size={19} /></span><div><span className="stat-label">Open deadlines</span><strong>{openTasks.length}</strong><small>Assignments and exams</small></div></div>
      </section>

      <section className="section-block" id="courses">
        <div className="section-heading"><div><p className="eyebrow">YOUR LIBRARY</p><h2>My courses</h2></div><button className="text-button" onClick={() => setShowCourse(true)}><Plus size={16} /> New course</button></div>
        {courses.length === 0 ? <div className="empty-state"><div className="empty-icon"><BookOpen size={25} /></div><h3>Your first notebook starts here</h3><p>Create a course to organize notes by semester, week and chapter.</p><button className="primary-button" onClick={() => setShowCourse(true)}><Plus size={16} /> Create a course</button></div> :
          <div className="course-grid">{courses.map((course, index) => <Link to={`/courses/${course._id}`} className={`course-card course-tone-${index % 4}`} key={course._id}>
            <div className="course-card-top"><span className="course-icon"><BookOpen size={20} /></span><ArrowUpRight size={18} className="course-arrow" /></div>
            <span className="course-semester">{course.semester}</span><h3>{course.name}</h3><p>{course.description || 'Open your notebook and keep learning.'}</p><span className="course-open">Open notebook <ArrowUpRight size={14} /></span>
          </Link>)}</div>}
      </section>

      {sharedNotes.length > 0 && <section className="section-block">
        <div className="section-heading"><div><p className="eyebrow">LEARN TOGETHER</p><h2>Shared with me</h2></div><span className="shared-section-count"><Users size={14} /> {sharedNotes.length} shared {sharedNotes.length === 1 ? 'note' : 'notes'}</span></div>
        <div className="course-grid">{sharedNotes.map(note => <Link to={`/notes/${note._id}`} className="course-card shared-course-card" key={note._id}>
          <div className="course-card-top"><span className="course-icon"><Users size={19} /></span><span className="shared-tag">{note.shares?.find(item => String(item.user) === String(user?.id || user?._id))?.permission || 'shared'}</span></div>
          <span className="course-semester">{note.course?.name || 'Shared notebook'}</span><h3>{note.title || 'Untitled note'}</h3><p>Shared by {note.owner?.name || 'a classmate'}</p><span className="course-open">Open shared note <ArrowUpRight size={14} /></span>
        </Link>)}</div>
      </section>}

      <section className="section-block deadline-section" id="deadlines">
        <div className="section-heading"><div><p className="eyebrow">STAY ON TRACK</p><h2>Upcoming deadlines</h2></div><button className="text-button" onClick={() => { if (courses.length) { setTaskForm(current => ({ ...current, courseId: courses[0]._id })); setShowTask(true); } else setError('Create a course before adding a deadline.'); }}><Plus size={16} /> Add deadline</button></div>
        {openTasks.length === 0 ? <div className="empty-inline"><Clock3 size={20} /><span>{tasks.length === 0 ? 'No deadlines yet. Add an assignment or exam to stay on track.' : 'All your open deadlines are done. Great work!'}</span></div> :
          <div className="task-list">{openTasks.map(renderTask)}</div>}
      </section>

      <section className="section-block" id="completed">
        <div className="section-heading"><div><p className="eyebrow">DONE</p><h2>Completed tasks</h2></div><span className="shared-section-count"><CheckCircle2 size={14} /> {completedTasks.length} completed</span></div>
        {completedTasks.length === 0 ? <div className="empty-inline"><CheckCircle2 size={20} /><span>Tasks you mark as complete will appear here.</span></div> :
          <div className="task-list">{completedTasks.map(renderTask)}</div>}
      </section>

      {showCourse && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowCourse(false)}><form className="modal-card" onSubmit={createCourse}>
        <div className="modal-heading"><div><p className="eyebrow">NEW NOTEBOOK</p><h2>Create a course</h2></div><button type="button" className="icon-button" onClick={() => setShowCourse(false)}><X size={19} /></button></div>
        <label>Course name</label><input className="form-input" value={courseForm.name} onChange={e => setCourseForm({ ...courseForm, name: e.target.value })} placeholder="e.g. Software Engineering" required />
        <label>Semester</label><input className="form-input" value={courseForm.semester} onChange={e => setCourseForm({ ...courseForm, semester: e.target.value })} placeholder="e.g. Fall 2026" required />
        <label>Description <span className="optional-label">(optional)</span></label><textarea className="form-input" rows="3" value={courseForm.description} onChange={e => setCourseForm({ ...courseForm, description: e.target.value })} placeholder="What will you study in this course?" />
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowCourse(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Creating...' : 'Create course'}</button></div>
      </form></div>}

      {showTask && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowTask(false)}><form className="modal-card" onSubmit={createTask}>
        <div className="modal-heading"><div><p className="eyebrow">PLAN AHEAD</p><h2>Add a deadline</h2></div><button type="button" className="icon-button" onClick={() => setShowTask(false)}><X size={19} /></button></div>
        <label>Task title</label><input className="form-input" value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} placeholder="e.g. Submit assignment 1" required />
        <label>Course</label><select className="form-input" value={taskForm.courseId} onChange={e => setTaskForm({ ...taskForm, courseId: e.target.value })} required><option value="">Choose a course</option>{courses.map(course => <option key={course._id} value={course._id}>{course.name}</option>)}</select>
        <label>Deadline</label><input className="form-input" type="date" value={taskForm.dueDate} onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })} required />
        <label>Type</label><select className="form-input" value={taskForm.kind} onChange={e => setTaskForm({ ...taskForm, kind: e.target.value })}><option value="assignment">Assignment</option><option value="exam">Exam</option><option value="other">Other</option></select>
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowTask(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving...' : 'Add deadline'}</button></div>
      </form></div>}
    </div>
  );
}