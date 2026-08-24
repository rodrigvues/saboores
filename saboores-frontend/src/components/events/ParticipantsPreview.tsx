import { Avatar, Button, Group, Skeleton, Text, UnstyledButton } from '@mantine/core';
import { IconChevronRight, IconUsers } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { useEventParticipants } from '../../hooks';
import { initials } from '../../utils/format';
import classes from './ParticipantsPreview.module.css';

/** Quantos avatares mostrar empilhados antes de virar "+N". */
const MAX_AVATARS = 4;

interface ParticipantsPreviewProps {
  eventId: string;
}

/**
 * Resumo de participantes da rodada: mostra a quantidade e alguns avatares
 * empilhados, e leva à lista completa ao clicar. Usado no cabeçalho do detalhe.
 */
export function ParticipantsPreview({ eventId }: ParticipantsPreviewProps) {
  const { data, isLoading, isError } = useEventParticipants(eventId);
  const to = `/rodadas/${eventId}/participantes`;

  if (isLoading) {
    return <Skeleton height={46} width={190} radius="xl" />;
  }

  // Se a contagem falhar, ainda deixamos navegar para a lista.
  if (isError) {
    return (
      <Button
        component={Link}
        to={to}
        variant="light"
        color="gray"
        leftSection={<IconUsers size={16} />}
      >
        Ver participantes
      </Button>
    );
  }

  const participants = data ?? [];
  const count = participants.length;
  const shown = participants.slice(0, MAX_AVATARS);
  const extra = count - shown.length;

  return (
    <UnstyledButton
      component={Link}
      to={to}
      className={classes.trigger}
      aria-label={`Ver ${count} participante(s) da rodada`}
    >
      <Group gap="sm" wrap="nowrap">
        {count > 0 ? (
          <Avatar.Group spacing="sm">
            {shown.map((participant) => (
              <Avatar
                key={participant.id}
                src={participant.avatarUrl}
                radius="xl"
                size={34}
                color="saboores"
              >
                {initials(participant.displayName)}
              </Avatar>
            ))}
            {extra > 0 && (
              <Avatar radius="xl" size={34} color="gray">
                +{extra}
              </Avatar>
            )}
          </Avatar.Group>
        ) : (
          <Avatar radius="xl" size={34} color="gray" variant="light">
            <IconUsers size={18} />
          </Avatar>
        )}

        <div style={{ lineHeight: 1.1 }}>
          <Text fz="sm" fw={700} lh={1.15}>
            {count > 0
              ? `${count} ${count === 1 ? 'participante' : 'participantes'}`
              : 'Ainda sem participantes'}
          </Text>
          <Text fz="xs" c="dimmed" lh={1.15}>
            {count > 0 ? 'Ver quem está na rodada' : 'Seja o primeiro a pedir'}
          </Text>
        </div>

        <IconChevronRight size={16} className={classes.chevron} />
      </Group>
    </UnstyledButton>
  );
}
