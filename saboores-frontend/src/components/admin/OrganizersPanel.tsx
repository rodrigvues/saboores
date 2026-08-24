import { useState } from 'react';
import {
  ActionIcon,
  Alert,
  Avatar,
  Button,
  Card,
  Group,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { IconAlertCircle, IconTrash, IconUserPlus } from '@tabler/icons-react';
import { DataState } from '../ui/DataState';
import { EmptyState } from '../ui/EmptyState';
import { env } from '../../config/env';
import { emailPlaceholder } from '../../utils/auth';
import { useConfirm } from '../../contexts/confirm-context';
import {
  useEventOrganizers,
  useInviteOrganizer,
  useRemoveOrganizer,
} from '../../hooks';
import { initials } from '../../utils/format';
import type { EventOrganizer } from '../../types/api';

/**
 * F3.1 — gestão de organizadores de um evento (convidar/remover).
 * Acessível a ADMIN e ao ORGANIZER vinculado (o backend é quem garante).
 */
export function OrganizersPanel({ eventId }: { eventId: string }) {
  const query = useEventOrganizers(eventId);
  const invite = useInviteOrganizer(eventId);
  const removeOrganizer = useRemoveOrganizer(eventId);
  const confirm = useConfirm();

  const [email, setEmail] = useState('');
  const [inviteError, setInviteError] = useState<string | null>(null);

  const handleInvite = async () => {
    const value = email.trim();
    if (!value) {
      setInviteError('Informe um e-mail.');
      return;
    }
    setInviteError(null);
    try {
      await invite.mutateAsync(value);
      setEmail('');
    } catch (e) {
      setInviteError(e instanceof Error ? e.message : 'Não foi possível convidar.');
    }
  };

  const handleRemove = async (organizer: EventOrganizer) => {
    const ok = await confirm({
      title: 'Remover organizador?',
      message: (
        <>
          <Text component="span" fw={600}>
            {organizer.displayName ?? organizer.fullName}
          </Text>{' '}
          perderá o acesso de organização a esta rodada. O papel dele(a) não muda.
        </>
      ),
      confirmLabel: 'Remover',
      danger: true,
    });
    if (!ok) return;
    removeOrganizer.mutate(organizer.id);
  };

  return (
    <Stack gap="lg">
      <Card withBorder radius="lg" padding="md">
        <Text fw={600} mb="xs">
          Convidar organizador
        </Text>
        <Text fz="sm" c="dimmed" mb="sm">
          Informe o e-mail de um usuário cadastrado. Ele passará a poder gerenciar
          esta rodada.
        </Text>
        <Group align="flex-start" wrap="nowrap">
          <TextInput
            placeholder={emailPlaceholder(env.allowedEmailDomain)}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.currentTarget.value)}
            error={inviteError}
            style={{ flex: 1 }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleInvite();
            }}
          />
          <Button
            leftSection={<IconUserPlus size={16} />}
            onClick={handleInvite}
            loading={invite.isPending}
          >
            Convidar
          </Button>
        </Group>
      </Card>

      {removeOrganizer.isError && (
        <Alert
          color="red"
          variant="light"
          icon={<IconAlertCircle size={18} />}
          withCloseButton
          onClose={() => removeOrganizer.reset()}
        >
          {removeOrganizer.error instanceof Error
            ? removeOrganizer.error.message
            : 'Não foi possível remover o organizador.'}
        </Alert>
      )}

      <DataState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        onRetry={() => query.refetch()}
      >
        {query.data && query.data.length > 0 ? (
          <Stack gap="sm">
            {query.data.map((organizer) => (
              <Card key={organizer.id} withBorder radius="lg" padding="md">
                <Group justify="space-between" wrap="nowrap">
                  <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                    <Avatar src={organizer.avatarUrl} color="saboores" radius="xl">
                      {initials(organizer.fullName)}
                    </Avatar>
                    <div style={{ minWidth: 0 }}>
                      <Text fw={600} truncate>
                        {organizer.displayName ?? organizer.fullName}
                      </Text>
                      <Text fz="xs" c="dimmed" truncate>
                        {organizer.email}
                      </Text>
                    </div>
                  </Group>
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    aria-label="Remover organizador"
                    onClick={() => handleRemove(organizer)}
                  >
                    <IconTrash size={18} />
                  </ActionIcon>
                </Group>
              </Card>
            ))}
          </Stack>
        ) : (
          <EmptyState
            icon={<IconUserPlus size={28} />}
            title="Sem organizadores convidados"
            description="Convide alguém pelo e-mail para ajudar a gerenciar esta rodada."
          />
        )}
      </DataState>
    </Stack>
  );
}
