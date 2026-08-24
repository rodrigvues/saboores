import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { listUsers } from '../services/users.service';
import { queryKeys } from '../lib/queryKeys';
import type { ListUsersParams } from '../types/api';

/** Diretório admin paginado (F3.2). Mantém a página anterior durante a busca. */
export function useUsers(params: ListUsersParams) {
  return useQuery({
    queryKey: queryKeys.users.list(params),
    queryFn: () => listUsers(params),
    placeholderData: keepPreviousData,
  });
}
