import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loading">Loading StudyNest...</div>;
  if (!user) return <Navigate to={allowedRoles?.includes('admin') ? '/admin/login' : '/login'} replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;
  }
  return <Outlet />;
}