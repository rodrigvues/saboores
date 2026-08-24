import { useQuery } from '@tanstack/react-query';
import { getMyProfile } from '../services/profile.service';
import { queryKeys } from '../lib/queryKeys';

/** Perfil do próprio usuário (F3.3). */
export function useProfile() {
  return useQuery({
    queryKey: queryKeys.profile.me(),
    queryFn: getMyProfile,
  });
}
