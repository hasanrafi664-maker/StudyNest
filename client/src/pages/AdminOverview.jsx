import { useEffect, useState } from 'react';
import { Activity, BookOpen, FileText, GraduationCap, ShieldCheck, Users, UserCheck, UserX, ArrowUpRight, RefreshCw } from 'lucide-react';
import api, { getErrorMessage } from '../api';

function number(value) { return new Intl.NumberFormat().format(value || 0); }
export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  async function load() {
    setBusy(true); setError('');
    try { const response = await api.get('/admin/overview'); setData(response.data); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }
  useEffect(() => { load(); }, []);
  const stats = data?.stats || {};
  const cards = [
    { label: 'Total students', value: stats.students, hint: `${number(stats.newStudents)} new in the last 7 days`, icon: GraduationCap, tone: 'blue' },
    { label: 'Courses', value: stats.courses, hint: 'Across all students', icon: BookOpen, tone: 'violet' },
    { label: 'Total notes', value: stats.notes, hint: 'Saved on the platform', icon: FileText, tone: 'amber' },
    { label: 'Total deadlines', value: stats.tasks, hint: 'Assignments and exams', icon: Activity, tone: 'green' }
  ];
  return <div className="admin-dashboard-page">
    <div className="admin-page-heading"><div><p className="admin-eyebrow">CONTROL CENTER</p><h1>Admin Overview</h1><p>An overview of the StudyNest platform in one place.</p></div><button className="admin-outline-button" onClick={load} disabled={busy}><RefreshCw size={15}/> Refresh</button></div>
    {error && <div className="alert error-alert">{error}</div>}
    <section className="admin-welcome-banner"><div><span className="admin-banner-kicker"><ShieldCheck size={14}/> SUPER ADMIN WORKSPACE</span><h2>Manage the platform with confidence.</h2><p>Monitor students, courses and learning materials.</p></div><div className="admin-banner-art"><div className="admin-banner-orbit orbit-one"/><div className="admin-banner-orbit orbit-two"/><ShieldCheck size={66}/></div></section>
    <div className="admin-section-title"><div><h2>Platform statistics</h2><p>Latest database figures</p></div><span className="admin-live-label"><i/> Live data</span></div>
    <section className="admin-stat-grid">{cards.map(card => <article className="admin-stat-card" key={card.label}><div className={`admin-stat-icon ${card.tone}`}><card.icon size={20}/></div><div className="admin-stat-label">{card.label}</div><strong>{busy ? '—' : number(card.value)}</strong><small>{card.hint}</small></article>)}</section>
    <section className="admin-lower-grid">
      <article className="admin-panel"><div className="admin-panel-heading"><div><h3>Recent students</h3><p>Most recently created accounts</p></div><Users size={19}/></div>
        {busy ? <div className="admin-empty">Loading...</div> : data?.recentUsers?.length ? <div className="admin-recent-list">{data.recentUsers.map(person => <div className="admin-recent-row" key={person._id}><span className="admin-mini-avatar">{person.name?.slice(0,1)?.toUpperCase()}</span><div><strong>{person.name}</strong><small>{person.email}</small></div><span className={`admin-status ${person.status}`}>{person.status === 'active' ? 'Active' : 'Suspended'}</span></div>)}</div> : <div className="admin-empty">No accounts yet.</div>}
      </article>
      <article className="admin-panel admin-health-panel"><div className="admin-panel-heading"><div><h3>Security &amp; accounts</h3><p>Current account status</p></div><ShieldCheck size={19}/></div><div className="admin-health-row"><span className="admin-health-icon green"><UserCheck size={17}/></span><div><strong>Active students</strong><small>Able to sign in</small></div><b>{number((stats.students || 0) - (stats.suspendedStudents || 0))}</b></div><div className="admin-health-row"><span className="admin-health-icon red"><UserX size={17}/></span><div><strong>Suspended students</strong><small>Access blocked</small></div><b>{number(stats.suspendedStudents)}</b></div><div className="admin-health-row"><span className="admin-health-icon blue"><ShieldCheck size={17}/></span><div><strong>Admin accounts</strong><small>Authorized administrators</small></div><b>{number(stats.admins)}</b></div><div className="admin-health-note"><Activity size={15}/> Every admin API request is permission-checked.</div></article>
    </section>
  </div>;
}