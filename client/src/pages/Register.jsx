import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  function change(key, value) { setForm(current => ({ ...current, [key]: value })); }
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { await register(form.name, form.email, form.password); navigate('/'); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }
  return (
    <div className="auth-page"><div className="auth-decoration decoration-one" /><div className="auth-decoration decoration-two" />
      <section className="auth-card">
        <div className="auth-brand"><span className="brand-mark"><BookOpen size={22} /></span><span>StudyNest</span></div>
        <p className="eyebrow">START YOUR JOURNEY</p><h1>Make room<br />for better learning.</h1>
        <p className="auth-subtitle">Create your account and bring your study life into one organized space.</p>
        <form onSubmit={submit} className="auth-form">
          <label>Full name</label><div className="input-wrap"><UserRound size={17} /><input value={form.name} onChange={e => change('name', e.target.value)} placeholder="Your name" required maxLength="80" /></div>
          <label>Email address</label><div className="input-wrap"><Mail size={17} /><input type="email" value={form.email} onChange={e => change('email', e.target.value)} placeholder="you@example.com" required /></div>
          <label>Password</label><div className="input-wrap"><LockKeyhole size={17} /><input type="password" value={form.password} onChange={e => change('password', e.target.value)} placeholder="At least 8 characters" minLength="8" required /></div>
          {error && <div className="alert error-alert">{error}</div>}
          <button className="primary-button full-button" disabled={busy}>{busy ? 'Creating account...' : 'Create my account'}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        <p className="auth-footnote">Your notes. Your courses. Your progress.</p>
      </section>
    </div>
  );
}
