import { Navigate } from 'react-router-dom';

import { useAuth } from 'src/hooks/useAuth';

interface PrivateRouteProps {
  children: React.ReactNode;
  redirectPath?: string;
}

export const PrivateRoute = ({ children, redirectPath = '/sign-in' }: PrivateRouteProps) => {
  const { isAuthenticated, token, user, isTokenValid } = useAuth();

  const tokenStillValid = token && isTokenValid && isTokenValid();

  if (!isAuthenticated || !tokenStillValid || !user) {
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
};
