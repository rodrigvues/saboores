import { Badge, Button, Card, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { IconSettings, IconToolsKitchen2 } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { DataState } from '../../components/ui/DataState';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageHeader } from '../../components/ui/PageHeader';
import { EventStatusBadge } from '../../components/ui/StatusBadges';
import { useManagedEvents } from '../../hooks';
import { formatEventWindow } from '../../utils/format';

export function PanelRoundsPage() {
  const { data, isLoading, isError, error, refetch } = useManagedEvents();

  return (
    <>
      <PageHeader
        title="Painel"
        description="Gerencie suas rodadas: pedidos, retirada, entrega e organizadores."
      />

      <DataState isLoading={isLoading} isError={isError} error={error} onRetry={refetch}>
        {data && data.length > 0 ? (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
            {data.map((event) => (
              <Card key={event.id} withBorder radius="lg" padding="lg">
                <Stack gap="sm" h="100%">
                  <Group justify="space-between" align="flex-start" wrap="nowrap">
                    <Title order={4} lineClamp={2}>
                      {event.title}
                    </Title>
                    <EventStatusBadge status={event.status} />
                  </Group>
                  <Badge variant="dot" color="saboores" radius="sm">
                    {event.typeTitle}
                  </Badge>
                  <Text fz="sm" c="dimmed">
                    {formatEventWindow(event.startsAt, event.endsAt)}
                  </Text>
                  <Button
                    component={Link}
                    to={`/painel/rodadas/${event.id}`}
                    mt="auto"
                    leftSection={<IconSettings size={16} />}
                  >
                    Gerenciar
                  </Button>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        ) : (
          <EmptyState
            icon={<IconToolsKitchen2 size={30} />}
            color="saboores"
            title="Nenhuma rodada ainda"
            description="As rodadas que você organiza aparecem aqui. Use o botão Criar para começar uma."
          />
        )}
      </DataState>
    </>
  );
}
