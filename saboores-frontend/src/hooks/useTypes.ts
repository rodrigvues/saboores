import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createType,
  getType,
  listTypes,
  updateType,
} from '../services/types.service';
import { queryKeys } from '../lib/queryKeys';
import type { CreateTypeRequest, UpdateTypeRequest } from '../types/api';

/** Tipos ativos (picker/gestão). `mine` = só os criados pelo usuário. */
export function useTypes(mine = false) {
  return useQuery({
    queryKey: queryKeys.types.list(mine),
    queryFn: () => listTypes(mine),
  });
}

/** Detalhe de um tipo (com itens). Desabilitado enquanto `id` for indefinido. */
export function useType(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.types.detail(id ?? ''),
    queryFn: () => getType(id as string),
    enabled: Boolean(id),
  });
}

/** Cria um tipo com seus itens. */
export function useCreateType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTypeRequest) => createType(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.types.all });
    },
  });
}

/** Edita um tipo (nome/descrição + upsert de itens). */
export function useUpdateType(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateTypeRequest) => updateType(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.types.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.types.detail(id) });
      // O detalhe da rodada lê os itens do tipo — revalida tudo de eventos.
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
    },
  });
}
