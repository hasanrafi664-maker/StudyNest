import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, LockKeyhole, Mail, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api';

export default function AdminLogin() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const user = await login(email, password);
      if (user.role !== 'admin') {
        logout();
        setError('This account does not have Super Admin permission.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }

  return (
    <div className="admin-auth-page">
      <div className="admin-auth-glow" />
      <section className="admin-auth-card">
        <div className="admin-auth-brand"><span><ShieldCheck size={23}/></span><div><strong>StudyNest</strong><small>ADMINISTRATION</small></div></div>
        <p className="admin-eyebrow">SECURE ADMIN ACCESS</p>
        <h1>Welcome, Admin.</h1>
        <p className="admin-auth-copy">Sign in with your authorized Super Admin account to manage StudyNest.</p>
        <form onSubmit={submit} className="admin-auth-form">
          <label>Admin email</label><div className="admin-input-wrap"><Mail size={17}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@example.com" required autoComplete="username"/></div>
          <label>Password</label><div className="admin-input-wrap"><LockKeyhole size={17}/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your admin password" required autoComplete="current-password"/></div>
          {error && <div className="alert error-alert">{error}</div>}
          <button className="admin-primary-button" disabled={busy}>{busy ? 'Verifying...' : 'Sign in as Super Admin'}</button>
        </form>
        <Link className="admin-back-link" to="/login"><ArrowLeft size={15}/> Back to Student Login</Link>
        <p className="admin-auth-foot">For authorized administrators only</p>
      </section>
    </div>
  );
}