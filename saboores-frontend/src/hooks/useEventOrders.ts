import { useQuery } from '@tanstack/react-query';
import { getEventOrders } from '../services/events.service';
import { queryKeys } from '../lib/queryKeys';

/** Pedidos de uma rodada (visão admin). */
export function useEventOrders(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.events.orders(id ?? ''),
    queryFn: () => getEventOrders(id as string),
    enabled: Boolean(id),
  });
}
