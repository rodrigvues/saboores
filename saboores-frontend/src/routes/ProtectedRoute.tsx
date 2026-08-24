import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '../contexts/session-context';

/** Exige sessão. Redireciona para /login preservando a rota pretendida. */
export function ProtectedRoute() {
  const { isAuthenticated } = useSession();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}
