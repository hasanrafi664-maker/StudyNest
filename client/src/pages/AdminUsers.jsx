import { useEffect, useState } from 'react';
import { Search, RefreshCw, Trash2, UserCheck, UserX, Users } from 'lucide-react';
import api, { getErrorMessage } from '../api';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    setBusy(true); setError('');
    try { const params = {}; if (search.trim()) params.q = search.trim(); if (status !== 'all') params.status = status; const response = await api.get('/admin/users', { params }); setUsers(response.data.users); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }
  useEffect(() => { load(); }, [status]);

  async function changeStatus(user) {
    const next = user.status === 'active' ? 'suspended' : 'active';
    const confirmed = window.confirm(`Are you sure you want to ${next === 'suspended' ? 'suspend' : 'reactivate'} ${user.name}'s account?`);
    if (!confirmed) return;
    try { await api.patch(`/admin/users/${user._id}/status`, { status: next }); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
  }

  async function deleteAccount(user) {
    const confirmed = window.confirm(`Permanently delete ${user.name}'s account? All of their courses, notes, deadlines and uploaded files will be removed, and they will be removed from notes shared with them. This cannot be undone.`);
    if (!confirmed) return;
    setError('');
    try { await api.delete(`/admin/users/${user._id}`); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
  }

  return <div className="admin-dashboard-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">USER ADMINISTRATION</p><h1>Student Management</h1><p>Find student accounts and control their access.</p></div><button className="admin-outline-button" onClick={load} disabled={busy}><RefreshCw size={15} /> Refresh</button></div>
    {error && <div className="alert error-alert">{error}</div>}
    <section className="admin-panel admin-table-panel"><div className="admin-table-toolbar"><div className="admin-search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()} placeholder="Search by name or email" /><button onClick={load}>Search</button></div><select className="admin-filter-select" value={status} onChange={e => setStatus(e.target.value)}><option value="all">All accounts</option><option value="active">Active</option><option value="suspended">Suspended</option></select></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Student</th><th>Email</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead><tbody>{busy ? <tr><td colSpan="5" className="admin-table-empty">Loading...</td></tr> : users.length ? users.map(user => <tr key={user._id}><td><div className="admin-table-person"><span className="admin-mini-avatar">{user.name?.slice(0, 1)?.toUpperCase()}</span><strong>{user.name}</strong></div></td><td>{user.email}</td><td>{new Date(user.createdAt).toLocaleDateString()}</td><td><span className={`admin-status ${user.status}`}>{user.status === 'active' ? 'Active' : 'Suspended'}</span></td><td><div style={{ display: 'flex', gap: 6 }}><button className={`admin-action-button ${user.status === 'active' ? 'suspend' : 'activate'}`} onClick={() => changeStatus(user)}>{user.status === 'active' ? <><UserX size={14} /> Suspend</> : <><UserCheck size={14} /> Activate</>}</button><button className="admin-action-button suspend" title="Delete account" onClick={() => deleteAccount(user)}><Trash2 size={14} /> Delete</button></div></td></tr>) : <tr><td colSpan="5" className="admin-table-empty"><Users size={22} /> No students found.</td></tr>}</tbody></table></div>
      <div className="admin-table-foot">Students shown: {users.length} <span>For security, admin accounts cannot be changed here.</span></div>
    </section>
  </div>;
}