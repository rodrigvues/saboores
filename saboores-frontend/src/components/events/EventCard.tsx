import {
  Badge,
  Button,
  Card,
  Group,
  Stack,
  Text,
  Title,
  Tooltip,
} from '@mantine/core';
import { IconClock, IconInfoCircle } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import type { EventListItem } from '../../types/api';
import { EventStatusBadge } from '../ui/StatusBadges';
import { Money } from '../ui/Money';
import { formatEventWindow } from '../../utils/format';

interface EventCardProps {
  event: EventListItem;
}

export function EventCard({ event }: EventCardProps) {
  const isOpen = event.status === 'OPEN';
  const isPizza = event.kind === 'PIZZA_SPLIT';

  return (
    <Card withBorder radius="lg" padding="lg" shadow="sm">
      <Stack gap="sm" h="100%">
        <Group justify="space-between" align="flex-start" wrap="nowrap" gap="xs">
          <Title order={4} lineClamp={2}>
            {event.title}
          </Title>
          <EventStatusBadge status={event.status} />
        </Group>

        <Group gap="xs">
          <Badge variant="dot" color={isPizza ? 'grape' : 'saboores'} radius="sm">
            {isPizza ? 'Racha de pizza' : event.typeTitle ?? 'Rodada'}
          </Badge>
          {isPizza && event.estimatedPerPerson && (
            <Badge variant="light" color="grape" radius="sm">
              ≈ <Money value={event.estimatedPerPerson} />/pessoa
            </Badge>
          )}
        </Group>

        {event.description && (
          <Text c="dimmed" fz="sm" lineClamp={2}>
            {event.description}
          </Text>
        )}

        <Group gap={6} c="dimmed">
          <IconClock size={15} />
          <Text fz="sm" c="dimmed">
            {formatEventWindow(event.startsAt, event.endsAt)}
          </Text>
          <Tooltip
            label="É só o horário final para entrar na rodada."
            withArrow
            multiline
            w={220}
          >
            <IconInfoCircle size={14} style={{ cursor: 'help' }} />
          </Tooltip>
        </Group>

        <Button
          component={Link}
          to={`/rodadas/${event.id}`}
          mt="auto"
          variant={isOpen ? 'filled' : 'light'}
          color={isPizza ? 'grape' : undefined}
          fullWidth
        >
          {isOpen ? (isPizza ? 'Ver e participar' : 'Ver itens e pedir') : 'Ver rodada'}
        </Button>
      </Stack>
    </Card>
  );
}
