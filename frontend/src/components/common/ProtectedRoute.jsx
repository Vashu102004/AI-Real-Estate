import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-surface-50">
        <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-gold-500 border-t-navy-950" />
        <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
          Verifying Session
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const fallback =
      user?.role === 'admin'
        ? '/admin'
        : user?.role === 'owner'
          ? '/owner/dashboard'
          : '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
}
