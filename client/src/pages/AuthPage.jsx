import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { firebaseEnabled } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api';
import { Brand, GoogleIcon, ThemeToggle } from '../components/ui';

const FIREBASE_ERRORS = {
  'auth/popup-blocked': 'Your browser blocked the Google popup. Allow popups for this site and try again.',
  'auth/unauthorized-domain': 'This domain is not allowed in Firebase (Authentication → Settings → Authorized domains).',
  'auth/operation-not-allowed': 'Google sign-in is not enabled in Firebase (Authentication → Sign-in method).',
  'auth/invalid-api-key': 'The Firebase API key is wrong. Check VITE_FIREBASE_API_KEY in client/.env.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'The Firebase API key is wrong. Check VITE_FIREBASE_API_KEY in client/.env.',
  'auth/network-request-failed': 'Could not reach Google. Check your internet connection.',
  'auth/internal-error': 'Google sign-in failed. Check the Firebase settings in client/.env.',
};

export default function AuthPage() {
  const { user, login, register, loginWithGoogle } = useAuth();
  const isSignup = useLocation().pathname === '/signup';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const googleSignIn = async () => {
    setBusy(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      // Closing the popup is not an error worth showing.
      if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
        toast.error(FIREBASE_ERRORS[err.code] || errorMessage(err));
      }
    } finally {
      setBusy(false);
    }
  };

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (isSignup) await register(form.name, form.email, form.password);
      else await login(form.email, form.password);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fade" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 18px', gap: 20, position: 'relative' }}>
      <div style={{ position: 'absolute', top: 16, right: 16 }}><ThemeToggle /></div>
      <Link to="/" style={{ textDecoration: 'none', color: 'var(--text)' }} aria-label="JobTrackr home"><Brand /></Link>
      <div className="card pop" style={{ width: '100%', maxWidth: 420, padding: 32, display: 'flex', flexDirection: 'column', gap: 20, boxShadow: 'var(--sh-md)', borderRadius: 'var(--r-xl)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, textAlign: 'center' }}>
          <h1 className="serif" style={{ fontSize: 24, fontWeight: 500 }}>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
          <p className="muted" style={{ fontSize: 14 }}>{isSignup ? 'Start tracking your applications in minutes.' : 'Log in to pick up where you left off.'}</p>
        </div>

        {firebaseEnabled && (
          <>
            <button type="button" className="btn btn-lg" onClick={googleSignIn} disabled={busy} style={{ width: '100%' }}>
              <GoogleIcon />Continue with Google
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              <span className="muted" style={{ fontSize: 12, fontWeight: 600, letterSpacing: '.06em' }}>OR</span>
              <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            </div>
          </>
        )}

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {isSignup && <label className="field">Name<input className="input" name="name" autoComplete="name" placeholder="Your name" value={form.name} onChange={set} required /></label>}
          <label className="field">Email<input className="input" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set} required /></label>
          <label className="field">Password
            <input className="input" name="password" type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} placeholder={isSignup ? 'At least 6 characters' : 'Your password'} minLength={isSignup ? 6 : undefined} value={form.password} onChange={set} required />
          </label>
          <button className="btn btn-primary btn-lg" type="submit" disabled={busy} style={{ width: '100%', marginTop: 4 }}>
            {busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
          </button>
        </form>
        <p className="muted" style={{ textAlign: 'center', fontSize: 14 }}>
          {isSignup ? 'Already have an account?' : 'Don’t have an account?'}{' '}
          <Link className="link" to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Log in' : 'Sign up'}</Link>
        </p>
      </div>
    </div>
  );
}
