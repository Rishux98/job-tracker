import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loading"><Loader2 className="spin" size={22} />Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
