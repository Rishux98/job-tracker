import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api';

export default function AuthPage() {
  const { user, login, register, loginWithGoogle } = useAuth();
  const googleEnabled = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h1>JobTrackr</h1>
        <p className="muted">Track every application in one place.</p>

        {googleEnabled && (
          <>
            <div className="google-btn">
              <GoogleLogin
                onSuccess={async ({ credential }) => {
                  try {
                    await loginWithGoogle(credential);
                  } catch (err) {
                    toast.error(errorMessage(err));
                  }
                }}
                onError={() => toast.error('Google sign-in was cancelled or failed')}
                text={isLogin ? 'signin_with' : 'signup_with'}
                width="316"
              />
            </div>
            <div className="divider"><span>or</span></div>
          </>
        )}
        {!isLogin && <label>Name<input name="name" value={form.name} onChange={set} required /></label>}
        <label>Email<input name="email" type="email" value={form.email} onChange={set} required /></label>
        <label>Password<input name="password" type="password" minLength={6} value={form.password} onChange={set} required /></label>
        <button className="btn full" disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}</button>
        <p className="muted small">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button type="button" className="link" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? 'Sign up' : 'Log in'}
          </button>
        </p>
      </form>
    </div>
  );
}
