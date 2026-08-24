import { useQuery } from '@tanstack/react-query';
import { getPublicProfile } from '../services/profile.service';
import { queryKeys } from '../lib/queryKeys';

/** Perfil público de outro usuário (F4.2). */
export function usePublicProfile(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.profile.public(id ?? ''),
    queryFn: () => getPublicProfile(id as string),
    enabled: Boolean(id),
  });
}
