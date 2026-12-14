import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CardSkeleton, Container } from '../ui';

export function ProtectedRoute({ allowedRoles = [], redirectTo = '/sign-in' }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F8FF] py-16">
        <Container className="max-w-3xl space-y-4">
          <CardSkeleton />
          <CardSkeleton />
        </Container>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const fallback = user.role === 'admin' ? '/admin' : '/app';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
