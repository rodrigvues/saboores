import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getEventDashboard,
  lockEventChoices,
  registerEventCost,
} from '../services/events.service';
import { cancelOrderByOrganizer } from '../services/orders.service';
import { queryKeys } from '../lib/queryKeys';

/** Dashboard de recomendação do racha (RP6). Mesmo endpoint do summary. */
export function useEventDashboard(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.events.summary(id ?? ''),
    queryFn: () => getEventDashboard(id as string),
    enabled: Boolean(id),
  });
}

function useInvalidateEvent(eventId: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.events.summary(eventId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(eventId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.events.orders(eventId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
  };
}

/** RP9 — fecha as escolhas da rodada. */
export function useLockChoices(eventId: string) {
  const invalidate = useInvalidateEvent(eventId);
  return useMutation({
    mutationFn: () => lockEventChoices(eventId),
    onSuccess: invalidate,
  });
}

/** RP9/RP10 — registra o custo real (+ evidência) e dispara o rateio. */
export function useRegisterCost(eventId: string) {
  const invalidate = useInvalidateEvent(eventId);
  return useMutation({
    mutationFn: (payload: { actualTotalCost: number; evidence?: File | null }) =>
      registerEventCost(eventId, payload),
    meta: { skipGlobalError: true },
    onSuccess: invalidate,
  });
}

/** RP11 — cancelamento de um pedido pelo organizador (recalcula o rateio). */
export function useCancelByOrganizer(eventId: string) {
  const invalidate = useInvalidateEvent(eventId);
  return useMutation({
    mutationFn: (orderId: string) => cancelOrderByOrganizer(orderId),
    onSuccess: invalidate,
  });
}
