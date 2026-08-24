import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deliverOrder } from '../services/orders.service';
import { queryKeys } from '../lib/queryKeys';

/** Confirma a entrega de um pedido e revalida pedidos + resumo da rodada. */
export function useDeliverOrder(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => deliverOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.events.orders(eventId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.events.summary(eventId) });
    },
  });
}
