import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createEvent, updateEvent } from '../services/events.service';
import { queryKeys } from '../lib/queryKeys';
import type {
  CreateEventRequest,
  CreatePizzaEventRequest,
  UpdateEventRequest,
} from '../types/api';

/** Cria uma rodada (pastel: tipo existente/novo; racha: config + PIX). */
export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEventRequest | CreatePizzaEventRequest) =>
      createEvent(payload),
    meta: { skipGlobalError: true },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.types.all });
    },
  });
}

/** Edita uma rodada (nome/datas/status). */
export function useUpdateEvent(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateEventRequest) => updateEvent(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(id) });
    },
  });
}
