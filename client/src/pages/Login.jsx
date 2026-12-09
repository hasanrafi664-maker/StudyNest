import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { await login(email, password); navigate('/'); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }
  return (
    <div className="auth-page">
      <div className="auth-decoration decoration-one" /><div className="auth-decoration decoration-two" />
      <section className="auth-card">
        <div className="auth-brand"><span className="brand-mark"><BookOpen size={22} /></span><span>StudyNest</span></div>
        <p className="eyebrow">WELCOME BACK</p><h1>Your study space<br />is waiting.</h1>
        <p className="auth-subtitle">Sign in to continue organizing your courses, notes and deadlines.</p>
        <form onSubmit={submit} className="auth-form">
          <label>Email address</label><div className="input-wrap"><Mail size={17} /><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required /></div>
          <label>Password</label><div className="input-wrap"><LockKeyhole size={17} /><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" required /></div>
          {error && <div className="alert error-alert">{error}</div>}
          <button className="primary-button full-button" disabled={busy}>{busy ? 'Signing in...' : 'Sign in to StudyNest'}</button>
        </form>
        <Link to="/admin/login" className="secondary-button full-button admin-entry-button"><ShieldCheck size={16} /> Sign in as Admin</Link>
        <p className="auth-switch">New to StudyNest? <Link to="/register">Create an account</Link></p>
        <p className="auth-footnote">Built for focused learning and better collaboration.</p>
      </section>
    </div>
  );
}