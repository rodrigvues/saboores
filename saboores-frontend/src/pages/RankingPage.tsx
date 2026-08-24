import { Avatar, Badge, Card, Group, Stack, Text, UnstyledButton } from '@mantine/core';
import { IconTrophy } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { DataState } from '../components/ui/DataState';
import { EmptyState } from '../components/ui/EmptyState';
import { useRanking } from '../hooks';
import { initials } from '../utils/format';

/** Cor da posição: pódio destacado (1–3), demais neutros. */
function positionColor(position: number): string {
  if (position === 1) return 'yellow';
  if (position === 2) return 'gray';
  if (position === 3) return 'orange';
  return 'saboores';
}

export function RankingPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useRanking();

  return (
    <Stack gap="lg">
      <PageHeader
        title="Ranking"
        description="Pontos por participação: 10 por rodada e 5 por item adquirido."
      />

      <DataState isLoading={isLoading} isError={isError} error={error} onRetry={refetch}>
        {data && data.length > 0 ? (
          <Stack gap="xs">
            {data.map((item) => (
              <UnstyledButton
                key={item.id}
                onClick={() => navigate(`/perfil/${item.id}`)}
              >
                <Card withBorder radius="lg" padding="sm">
                  <Group justify="space-between" wrap="nowrap">
                    <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                      <Badge
                        size="lg"
                        circle
                        variant="filled"
                        color={positionColor(item.position)}
                      >
                        {item.position}
                      </Badge>
                      <Avatar src={item.avatarUrl} color="saboores" radius="xl">
                        {initials(item.displayName)}
                      </Avatar>
                      <Text fw={600} truncate>
                        {item.displayName}
                      </Text>
                    </Group>
                    <Text fw={700} c="saboores.7" style={{ whiteSpace: 'nowrap' }}>
                      {item.points} pts
                    </Text>
                  </Group>
                </Card>
              </UnstyledButton>
            ))}
          </Stack>
        ) : (
          <EmptyState
            icon={<IconTrophy size={28} />}
            title="Ranking ainda vazio"
            description="Assim que houver pedidos confirmados, o ranking aparece aqui."
          />
        )}
      </DataState>
    </Stack>
  );
}
