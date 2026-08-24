/**
 * Fábrica central de query keys do React Query.
 * Mantém o cache consistente e facilita invalidações.
 */
export const queryKeys = {
  events: {
    all: ['events'] as const,
    list: () => [...queryKeys.events.all, 'list'] as const,
    managed: () => [...queryKeys.events.all, 'managed'] as const,
    detail: (id: string) => [...queryKeys.events.all, 'detail', id] as const,
    orders: (id: string) => [...queryKeys.events.all, 'orders', id] as const,
    summary: (id: string) => [...queryKeys.events.all, 'summary', id] as const,
    organizers: (id: string) => [...queryKeys.events.all, 'organizers', id] as const,
    participants: (id: string) => [...queryKeys.events.all, 'participants', id] as const,
  },
  types: {
    all: ['types'] as const,
    list: (mine: boolean) => [...queryKeys.types.all, 'list', mine] as const,
    detail: (id: string) => [...queryKeys.types.all, 'detail', id] as const,
  },
  flavors: {
    all: ['flavors'] as const,
    forEvent: (eventId: string) =>
      [...queryKeys.flavors.all, 'event', eventId] as const,
    manage: () => [...queryKeys.flavors.all, 'manage'] as const,
  },
  preferenceQuestions: {
    all: ['preference-questions'] as const,
    list: () => [...queryKeys.preferenceQuestions.all, 'list'] as const,
  },
  orders: {
    all: ['orders'] as const,
    byUser: (userId: string) => [...queryKeys.orders.all, 'user', userId] as const,
    participation: (eventId: string) =>
      [...queryKeys.orders.all, 'participation', eventId] as const,
  },
  profile: {
    all: ['profile'] as const,
    me: () => [...queryKeys.profile.all, 'me'] as const,
    public: (id: string) => [...queryKeys.profile.all, 'public', id] as const,
  },
  users: {
    all: ['users'] as const,
    list: (params: unknown) => [...queryKeys.users.all, 'list', params] as const,
  },
  ranking: {
    all: ['ranking'] as const,
    list: () => [...queryKeys.ranking.all, 'list'] as const,
  },
} as const;
