import {
  Avatar,
  Badge,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { IconTrophy } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { DataState } from '../components/ui/DataState';
import { usePublicProfile } from '../hooks';
import { initials } from '../utils/format';

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Paper withBorder radius="md" p="md" ta="center">
      <Text fw={800} fz={28} lh={1} c="saboores.7">
        {value}
      </Text>
      <Text fz="xs" c="dimmed" mt={4}>
        {label}
      </Text>
    </Paper>
  );
}

export function PublicProfilePage() {
  const { id } = useParams();
  const { data, isLoading, isError, error, refetch } = usePublicProfile(id);

  return (
    <Stack gap="lg">
      <PageHeader title="Perfil" backTo="/ranking" backLabel="Ranking" />

      <DataState isLoading={isLoading} isError={isError} error={error} onRetry={refetch}>
        {data && (
          <Stack gap="lg">
            <Paper withBorder radius="lg" p="xl">
              <Group gap="lg" wrap="nowrap">
                <Avatar src={data.avatarUrl} color="saboores" radius="xl" size={88}>
                  {initials(data.displayName)}
                </Avatar>
                <div style={{ minWidth: 0 }}>
                  <Title order={3}>{data.displayName}</Title>
                  {data.team && (
                    <Text c="dimmed" fz="sm">
                      {data.team}
                    </Text>
                  )}
                  <Group gap="xs" mt={6}>
                    <Badge
                      leftSection={<IconTrophy size={14} />}
                      color="saboores"
                      variant="light"
                    >
                      {data.rank ? `#${data.rank} no ranking` : 'Sem ranking ainda'}
                    </Badge>
                    <Badge variant="light" color="gray">
                      {data.stats.points} pts
                    </Badge>
                  </Group>
                </div>
              </Group>

              {data.bio && (
                <Text fz="sm" mt="lg">
                  {data.bio}
                </Text>
              )}
            </Paper>

            <SimpleGrid cols={{ base: 3 }} spacing="sm">
              <StatCard label="Rodadas" value={data.stats.roundsParticipated} />
              <StatCard label="Itens" value={data.stats.itemsAcquired} />
              <StatCard label="Pontos" value={data.stats.points} />
            </SimpleGrid>
          </Stack>
        )}
      </DataState>
    </Stack>
  );
}
