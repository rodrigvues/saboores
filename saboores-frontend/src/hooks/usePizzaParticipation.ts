import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createPizzaParticipation,
  editParticipation,
  getMyParticipation,
} from '../services/orders.service';
import { queryKeys } from '../lib/queryKeys';
import type {
  CreatePizzaParticipationRequest,
  UpdateParticipationRequest,
} from '../types/api';

/** Minha participação no racha (ou null enquanto não entrei). */
export function useMyParticipation(eventId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.orders.participation(eventId ?? ''),
    queryFn: () => getMyParticipation(eventId as string),
    enabled: Boolean(eventId),
  });
}

function invalidateForEvent(
  queryClient: ReturnType<typeof useQueryClient>,
  eventId: string,
) {
  queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
  queryClient.invalidateQueries({
    queryKey: queryKeys.orders.participation(eventId),
  });
  queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(eventId) });
  queryClient.invalidateQueries({ queryKey: queryKeys.events.summary(eventId) });
  queryClient.invalidateQueries({
    queryKey: queryKeys.events.participants(eventId),
  });
}

/** Cria a participação no racha e revalida pedidos + detalhe da rodada. */
export function useCreatePizzaParticipation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePizzaParticipationRequest) =>
      createPizzaParticipation(payload),
    // O erro (ex.: entrada única) é mostrado inline na tela de participação.
    meta: { skipGlobalError: true },
    onSuccess: (_data, variables) =>
      invalidateForEvent(queryClient, variables.eventId),
  });
}

/** Edita a própria participação (janela de 10 min) e revalida o cache. */
export function useEditParticipation(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      orderId: string;
      payload: UpdateParticipationRequest;
    }) => editParticipation(params.orderId, params.payload),
    meta: { skipGlobalError: true },
    onSuccess: () => invalidateForEvent(queryClient, eventId),
  });
}
