import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { roleName } from '../utils/roles';

/** Needs a signed-in user, and one of `roles` when given. */
export default function ProtectedRoute({ roles, children }) {
  const location = useLocation();
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles?.length && !roles.includes(roleName(user))) return <Navigate to="/" replace />;
  return children;
}
