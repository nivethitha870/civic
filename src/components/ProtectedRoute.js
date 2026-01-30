import { Navigate } from 'react-router-dom';
import { authService } from '../services/auth';

export function ProtectedRoute({ children, requireAdmin = false }) {
  const user = authService.getCurrentUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !authService.isAdmin()) {
    return <Navigate to="/" replace />;
  }

  return children;
}

