import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '../contexts/session-context';

/**
 * Exige acesso ao **Painel**: ORGANIZER (gerencia rodadas vinculadas) ou ADMIN
 * (gerencia todas). Um USER comum cria sua 1ª rodada pelo botão global "Criar"
 * e, ao virar ORGANIZER, passa a ver o Painel. O backend valida posse por rodada.
 */
export function ManagerRoute() {
  const { isAdmin, isOrganizer } = useSession();

  if (!isAdmin && !isOrganizer) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
