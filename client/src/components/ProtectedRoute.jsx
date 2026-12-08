import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const [slow, setSlow] = useState(false);

  // A free Render server sleeps when idle and takes up to a minute to wake up.
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(t);
  }, [loading]);

  if (loading) {
    return (
      <div className="page-loading" style={{ flexDirection: 'column', textAlign: 'center', padding: 24 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Loader2 className="spin" size={22} />Loading…</span>
        {slow && <span className="muted">Waking up the server — this can take up to a minute after it has been idle.</span>}
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
