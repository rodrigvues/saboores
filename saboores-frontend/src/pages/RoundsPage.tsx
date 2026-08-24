import { SimpleGrid, Tabs } from '@mantine/core';
import { IconClock, IconList, IconToolsKitchen2 } from '@tabler/icons-react';
import { useMemo, useState } from 'react';
import { EventCard } from '../components/events/EventCard';
import { DataState } from '../components/ui/DataState';
import { EmptyState } from '../components/ui/EmptyState';
import { HeroGreeting } from '../components/ui/HeroGreeting';
import { PageHeader } from '../components/ui/PageHeader';
import { useSession } from '../contexts/session-context';
import { useEvents } from '../hooks';
import type { EventListItem } from '../types/api';

function sortRounds(events: EventListItem[]): EventListItem[] {
  return [...events].sort((a, b) => {
    // Abertas primeiro; depois por início mais próximo.
    if (a.status === 'OPEN' && b.status !== 'OPEN') return -1;
    if (a.status !== 'OPEN' && b.status === 'OPEN') return 1;
    return new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();
  });
}

/** RP8 — "Próximas" = horário-limite (endsAt) ainda não passou. */
function isUpcoming(event: EventListItem): boolean {
  return new Date(event.endsAt).getTime() > Date.now();
}

export function RoundsPage() {
  const { user } = useSession();
  const { data, isLoading, isError, error, refetch } = useEvents();
  const [tab, setTab] = useState<string | null>('upcoming');

  const all = useMemo(() => (data ? sortRounds(data) : []), [data]);
  const upcoming = useMemo(() => all.filter(isUpcoming), [all]);
  const rounds = tab === 'all' ? all : upcoming;

  return (
    <>
      <HeroGreeting name={user?.name} />
      <PageHeader
        title="Rodadas"
        description="Escolha uma rodada aberta e monte seu pedido."
      />

      <Tabs value={tab} onChange={setTab} mb="lg">
        <Tabs.List>
          <Tabs.Tab value="upcoming" leftSection={<IconClock size={16} />}>
            Próximas
          </Tabs.Tab>
          <Tabs.Tab value="all" leftSection={<IconList size={16} />}>
            Todas
          </Tabs.Tab>
        </Tabs.List>
      </Tabs>

      <DataState isLoading={isLoading} isError={isError} error={error} onRetry={refetch}>
        {rounds.length > 0 ? (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
            {rounds.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </SimpleGrid>
        ) : (
          <EmptyState
            icon={<IconToolsKitchen2 size={30} />}
            color="saboores"
            title={
              tab === 'upcoming'
                ? 'Nenhuma rodada em aberto'
                : 'Nenhuma rodada por aqui ainda'
            }
            description={
              tab === 'upcoming'
                ? 'As rodadas cujo horário-limite já passou estão na aba "Todas".'
                : 'Assim que abrirem uma nova rodada, ela aparece aqui.'
            }
          />
        )}
      </DataState>
    </>
  );
}
