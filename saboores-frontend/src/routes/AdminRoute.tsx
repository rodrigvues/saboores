import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '../contexts/session-context';

/** Exige acesso de administrador (e-mail de admin + passcode no login). */
export function AdminRoute() {
  const { isAdmin } = useSession();

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
