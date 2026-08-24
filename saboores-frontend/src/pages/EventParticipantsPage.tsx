import {
  Avatar,
  Card,
  Group,
  SimpleGrid,
  Stack,
  Text,
  UnstyledButton,
} from '@mantine/core';
import { IconUsers } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { DataState } from '../components/ui/DataState';
import { EmptyState } from '../components/ui/EmptyState';
import { useEventParticipants } from '../hooks';
import { initials } from '../utils/format';

export function EventParticipantsPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useEventParticipants(eventId);

  return (
    <Stack>
      <PageHeader
        title="Participantes"
        description="Quem está participando desta rodada."
        backTo={`/rodadas/${eventId}`}
        backLabel="Voltar à rodada"
      />

      <DataState isLoading={isLoading} isError={isError} error={error} onRetry={refetch}>
        {data && data.length > 0 ? (
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            {data.map((participant) => (
              <UnstyledButton
                key={participant.id}
                onClick={() => navigate(`/perfil/${participant.id}`)}
              >
                <Card withBorder radius="lg" padding="sm">
                  <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                    <Avatar src={participant.avatarUrl} color="saboores" radius="xl">
                      {initials(participant.displayName)}
                    </Avatar>
                    <Text fw={600} truncate>
                      {participant.displayName}
                    </Text>
                  </Group>
                </Card>
              </UnstyledButton>
            ))}
          </SimpleGrid>
        ) : (
          <EmptyState
            icon={<IconUsers size={28} />}
            title="Ninguém por aqui ainda"
            description="Assim que houver pedidos nesta rodada, os participantes aparecem aqui."
          />
        )}
      </DataState>
    </Stack>
  );
}
