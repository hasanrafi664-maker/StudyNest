import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Activity, BookOpen, GraduationCap, LayoutDashboard, LogOut, ShieldCheck, Users, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  function signOut() { logout(); navigate('/admin/login', { replace: true }); }
  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <div className="admin-brand"><span><ShieldCheck size={22}/></span><div><strong>StudyNest</strong><small>SUPER ADMIN</small></div></div>
      <div className="admin-nav-label">MAIN MENU</div>
      <nav className="admin-nav">
        <NavLink to="/admin" end><LayoutDashboard size={18}/> Overview</NavLink>
        <NavLink to="/admin/users"><Users size={18}/> Students</NavLink>
        <NavLink to="/admin/courses"><BookOpen size={18}/> Courses</NavLink>
        <NavLink to="/admin/notes"><FileText size={18}/> Notes</NavLink>
      </nav>
      <div className="admin-sidebar-spacer"/>
      <div className="admin-security-card"><ShieldCheck size={18}/><strong>Secure admin area</strong><span>Your admin access is active.</span></div>
      <div className="admin-user-card"><div className="admin-avatar">{user?.name?.slice(0,1)?.toUpperCase() || 'A'}</div><div><strong>{user?.name}</strong><span>{user?.email}</span><small>SUPER ADMIN</small></div><button title="Logout" onClick={signOut}><LogOut size={17}/></button></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="admin-topbar-dot"/> Administration / <strong>StudyNest Control Center</strong></div><div className="admin-topbar-right"><span><Activity size={15}/> System console</span><span className="admin-top-avatar">{user?.name?.slice(0,1)?.toUpperCase() || 'A'}</span></div></header>
      <div className="admin-page-content"><Outlet/></div>
    </main>
  </div>;
}