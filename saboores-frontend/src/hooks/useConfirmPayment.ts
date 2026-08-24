import { useMutation, useQueryClient } from '@tanstack/react-query';
import { confirmPayment } from '../services/orders.service';
import { queryKeys } from '../lib/queryKeys';

/** Confirma pagamento (admin) e revalida pedidos + resumo da rodada. */
export function useConfirmPayment(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => confirmPayment(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.events.orders(eventId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.events.summary(eventId) });
    },
  });
}
