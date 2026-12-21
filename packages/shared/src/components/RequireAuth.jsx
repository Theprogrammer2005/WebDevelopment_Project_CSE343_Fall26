import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/useAuth.js';

// Wraps the routes that need an account. After signing in, people return to the page they wanted.
export default function RequireAuth() {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  if (user) return <Outlet />;
  return <Navigate to="/login" state={{ from: pathname + search }} replace />;
}
