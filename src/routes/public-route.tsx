// src/routes/PublicRoute.tsx
import { Navigate } from 'react-router-dom';

import { useAuth } from 'src/hooks/useAuth';

interface PublicRouteProps {
  children: React.ReactNode;
  redirectPath?: string;
}

export const PublicRoute = ({ children, redirectPath = '/' }: PublicRouteProps) => {
  const { isAuthenticated, token, user } = useAuth();

  if (isAuthenticated && token && user) {
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
};
