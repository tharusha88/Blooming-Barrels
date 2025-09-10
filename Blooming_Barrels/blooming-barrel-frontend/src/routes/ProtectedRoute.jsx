import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getStoredUser, isAuthenticated } from '../utils/jwt';

/**
 * Usage:
 * <ProtectedRoute roles={["garden_expert"]}><Dashboard /></ProtectedRoute>
 * If roles omitted: only requires authentication.
 */
export default function ProtectedRoute({ roles, children }) {
  const location = useLocation();
  const isAuthed = isAuthenticated();
  const user = getStoredUser();
  
  useEffect(() => {
    // Store the current path for redirect after login
    if (!isAuthed) {
      localStorage.setItem('redirectAfterLogin', location.pathname);
    }
  }, [isAuthed, location.pathname]);

  if (!isAuthed || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Support user.role.name, user.role, or user.role_name
  const userRole = user.role?.name || user.role || user.role_name;
  if (roles && roles.length && !roles.includes(userRole)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
