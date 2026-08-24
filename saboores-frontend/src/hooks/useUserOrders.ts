import { useQuery } from '@tanstack/react-query';
import { listUserOrders } from '../services/orders.service';
import { queryKeys } from '../lib/queryKeys';
import { useSession } from '../contexts/session-context';

/** Histórico de pedidos do usuário logado (derivado do token no backend). */
export function useUserOrders() {
  const { user } = useSession();
  return useQuery({
    queryKey: queryKeys.orders.byUser(user?.id ?? ''),
    queryFn: listUserOrders,
    enabled: Boolean(user),
  });
}
