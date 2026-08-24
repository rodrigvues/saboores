import { useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Divider,
  Group,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import {
  IconAlertCircle,
  IconCandy,
  IconEdit,
  IconInfoCircle,
  IconPizza,
  IconUsers,
} from '@tabler/icons-react';
import { PageHeader } from '../ui/PageHeader';
import { Money } from '../ui/Money';
import { EventStatusBadge, PaymentStatusBadge } from '../ui/StatusBadges';
import { ParticipantsPreview } from './ParticipantsPreview';
import { PixPanel } from './PixPanel';
import {
  PizzaParticipationForm,
  type ParticipationDraft,
} from './PizzaParticipationForm';
import { DataState } from '../ui/DataState';
import {
  useBeforeDeadline,
  useCreatePizzaParticipation,
  useEditParticipation,
  useFlavors,
  useMyParticipation,
  usePreferenceQuestions,
  useEventParticipants,
} from '../../hooks';
import { useConfirm } from '../../contexts/confirm-context';
import { formatEventWindow } from '../../utils/format';
import type { EventDetail, PizzaParticipation } from '../../types/api';

interface Props {
  event: EventDetail;
}

/** RP5/RP7 — tela de participação no racha de pizza (votos + formulário). */
export function PizzaRoundDetail({ event }: Props) {
  const eventId = event.id;
  const config = event.pizza;
  const myParticipation = useMyParticipation(eventId);
  const flavors = useFlavors(eventId);
  const questions = usePreferenceQuestions();
  const participants = useEventParticipants(eventId);
  const confirm = useConfirm();

  const createMutation = useCreatePizzaParticipation();
  const editMutation = useEditParticipation(eventId);
  const [editing, setEditing] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const isOpen = event.status === 'OPEN';
  const isLocked = Boolean(config?.choicesLockedAt);
  const maxFlavors = config?.maxFlavorsPerOrder ?? 3;
  const maxSlices = event.maxItemsPerOrder;

  const participation = myParticipation.data ?? null;
  const canCreate = isOpen && !isLocked && !participation;

  const handleCreate = async (payload: {
    flavorIds: string[];
    slicesWanted: number;
    answers: { questionId: string; answer: boolean }[];
  }) => {
    setFormError(null);
    const ok = await confirm({
      title: 'Entrar no racha?',
      message:
        'Ao confirmar, você entra no racha pra valer. Não dá para cancelar sua entrada — só o organizador pode. Você ainda pode editar suas escolhas por 10 minutos.',
      confirmLabel: 'Entrar pra valer',
      confirmColor: 'grape',
    });
    if (!ok) return;
    try {
      await createMutation.mutateAsync({ eventId, ...payload });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Não foi possível entrar.');
    }
  };

  const handleEdit = async (payload: {
    flavorIds: string[];
    slicesWanted: number;
    answers: { questionId: string; answer: boolean }[];
  }) => {
    if (!participation) return;
    setFormError(null);
    try {
      await editMutation.mutateAsync({ orderId: participation.id, payload });
      setEditing(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Não foi possível salvar.');
    }
  };

  const estimate = participation?.estimatedPerPerson ?? null;

  return (
    <DataState
      isLoading={myParticipation.isLoading || flavors.isLoading || questions.isLoading}
      isError={myParticipation.isError}
      error={myParticipation.error}
      onRetry={myParticipation.refetch}
    >
      <PageHeader
        title={event.title}
        backTo="/"
        backLabel="Rodadas"
        description={`Racha de pizza · entra até ${formatEventWindow(event.startsAt, event.endsAt)}`}
        action={
          <Group gap="sm">
            <ParticipantsPreview eventId={eventId} />
            <EventStatusBadge status={event.status} size="lg" />
          </Group>
        }
      />

      {!isOpen && (
        <Alert color="gray" variant="light" icon={<IconInfoCircle size={18} />} mb="lg">
          Esta rodada não está aberta para novas entradas.
        </Alert>
      )}
      {isOpen && isLocked && !participation && (
        <Alert color="gray" variant="light" icon={<IconInfoCircle size={18} />} mb="lg">
          As escolhas desta rodada já foram fechadas pelo organizador.
        </Alert>
      )}

      {/* Já participou */}
      {participation && !editing && (
        <ParticipationSummary
          participation={participation}
          estimate={estimate}
          pixKey={config?.pixKey ?? null}
          pixQrUrl={config?.pixQrUrl ?? null}
          participantCount={participants.data?.length ?? 0}
          canEdit={isOpen && !isLocked}
          onEdit={() => setEditing(true)}
        />
      )}

      {/* Formulário de edição */}
      {participation && editing && (
        <Card withBorder radius="lg" padding="lg" maw={640}>
          <Title order={5} mb="md">
            Editar minha participação
          </Title>
          <PizzaParticipationForm
            flavors={flavors.data ?? []}
            questions={questions.data ?? []}
            maxFlavors={maxFlavors}
            maxSlices={maxSlices}
            initial={toDraft(participation)}
            pending={editMutation.isPending}
            error={formError}
            submitLabel="Salvar alterações"
            onSubmit={handleEdit}
            onCancel={() => {
              setEditing(false);
              setFormError(null);
            }}
          />
        </Card>
      )}

      {/* Ainda não participou — formulário de entrada */}
      {canCreate && (
        <Card withBorder radius="lg" padding="lg" maw={640}>
          <Stack gap={4} mb="md">
            <Title order={5}>Vote nos sabores e entre no racha</Title>
            <Text c="dimmed" fz="sm">
              Marque os sabores que você toparia (até {maxFlavors}) e diga quantas
              fatias costuma comer. É tudo aproximado — ajuda a recomendar a compra.
            </Text>
          </Stack>
          <PizzaParticipationForm
            flavors={flavors.data ?? []}
            questions={questions.data ?? []}
            maxFlavors={maxFlavors}
            maxSlices={maxSlices}
            pending={createMutation.isPending}
            error={formError}
            submitLabel="Entrar no racha"
            onSubmit={handleCreate}
          />
        </Card>
      )}
    </DataState>
  );
}

function toDraft(participation: PizzaParticipation): ParticipationDraft {
  return {
    flavorIds: participation.flavors.map((flavor) => flavor.id),
    slicesWanted: participation.slicesWanted ?? 1,
    answers: Object.fromEntries(
      participation.answers.map((answer) => [answer.questionId, answer.answer]),
    ),
  };
}

interface SummaryProps {
  participation: PizzaParticipation;
  estimate: string | null;
  pixKey: string | null;
  pixQrUrl: string | null;
  participantCount: number;
  canEdit: boolean;
  onEdit: () => void;
}

function ParticipationSummary({
  participation,
  estimate,
  pixKey,
  pixQrUrl,
  participantCount,
  canEdit,
  onEdit,
}: SummaryProps) {
  const settled = participation.amountDue !== null;
  // A janela de edição (10 min) vence sozinha: o hook re-renderiza no instante
  // exato, então o botão desaparece sem depender de outra interação.
  const withinWindow = useBeforeDeadline(participation.editableUntil);
  const showEdit = canEdit && withinWindow && !settled;
  const fewPeople = participantCount > 0 && participantCount <= 3;

  return (
    <Stack gap="lg" maw={640}>
      <Card withBorder radius="lg" padding="lg" bg="grape.0">
        <Stack gap="sm">
          <Group justify="space-between">
            <Text fw={700}>Você está no racha 🍕</Text>
            <PaymentStatusBadge status={participation.paymentStatus} />
          </Group>
          {settled ? (
            <Group justify="space-between" align="center">
              <Text c="dimmed" fz="sm">
                Seu valor (custo real dividido):
              </Text>
              <Money fw={800} fz={26} value={participation.amountDue as string} />
            </Group>
          ) : (
            <Group justify="space-between" align="center">
              <Text c="dimmed" fz="sm">
                Estimativa por pessoa:
              </Text>
              <Group gap={4} align="baseline">
                <Text c="dimmed">≈</Text>
                {estimate ? (
                  <Money fw={800} fz={26} value={estimate} />
                ) : (
                  <Text fw={700} fz="lg" c="dimmed">
                    a calcular
                  </Text>
                )}
              </Group>
            </Group>
          )}
        </Stack>
      </Card>

      {!settled && fewPeople && (
        <Alert color="blue" variant="light" icon={<IconUsers size={18} />}>
          Calma que tem mais gente entrando! Com poucas pessoas a estimativa
          oscila — acompanhe na área de pedidos para ver os valores atualizados.
        </Alert>
      )}

      {settled && (
        <Card withBorder radius="lg" padding="lg">
          <PixPanel pixKey={pixKey} pixQrUrl={pixQrUrl} />
        </Card>
      )}

      <Card withBorder radius="lg" padding="lg">
        <Stack gap="sm">
          <Group justify="space-between">
            <Text fw={700}>Minhas escolhas</Text>
            {showEdit && (
              <Button
                size="xs"
                variant="light"
                color="grape"
                leftSection={<IconEdit size={14} />}
                onClick={onEdit}
              >
                Editar
              </Button>
            )}
          </Group>
          <Group gap="xs">
            {participation.flavors.map((flavor) => (
              <Badge
                key={flavor.id}
                variant="light"
                color={flavor.isSweet ? 'pink' : 'grape'}
                leftSection={
                  flavor.isSweet ? <IconCandy size={12} /> : <IconPizza size={12} />
                }
              >
                {flavor.name}
              </Badge>
            ))}
          </Group>
          <Divider />
          <Text fz="sm" c="dimmed">
            Fatias que você costuma comer:{' '}
            <Text span fw={700} c="dark">
              {participation.slicesWanted ?? '—'}
            </Text>
          </Text>
          {participation.answers
            .filter((answer) => answer.answer)
            .map((answer) => (
              <Text key={answer.questionId} fz="sm" c="dimmed">
                ✓ {answer.text}
              </Text>
            ))}
          {showEdit ? (
            <Text fz="xs" c="dimmed">
              Você pode editar suas escolhas por mais alguns minutos.
            </Text>
          ) : (
            !settled && (
              <Group gap={6} c="dimmed">
                <IconAlertCircle size={14} />
                <Text fz="xs">
                  Janela de edição encerrada. Só o organizador pode alterar/cancelar.
                </Text>
              </Group>
            )
          )}
        </Stack>
      </Card>
    </Stack>
  );
}
