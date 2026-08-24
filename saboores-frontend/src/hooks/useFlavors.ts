import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createFlavor,
  listFlavorsForEvent,
  listManageableFlavors,
  updateFlavor,
} from '../services/flavors.service';
import { queryKeys } from '../lib/queryKeys';
import type { CreateFlavorRequest, UpdateFlavorRequest } from '../types/api';

/** Sabores para a escolha do participante numa rodada (globais + extras). */
export function useFlavors(eventId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.flavors.forEvent(eventId ?? ''),
    queryFn: () => listFlavorsForEvent(eventId as string),
    enabled: Boolean(eventId),
  });
}

/** Sabores que o usuário pode editar (CRUD). */
export function useManageableFlavors() {
  return useQuery({
    queryKey: queryKeys.flavors.manage(),
    queryFn: listManageableFlavors,
  });
}

/** Cria um sabor (global = ADMIN; extra = organizer do evento). */
export function useCreateFlavor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateFlavorRequest) => createFlavor(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.flavors.all });
    },
  });
}

/** Edita/desativa um sabor. */
export function useUpdateFlavor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: { id: string; payload: UpdateFlavorRequest }) =>
      updateFlavor(params.id, params.payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.flavors.all });
    },
  });
}
