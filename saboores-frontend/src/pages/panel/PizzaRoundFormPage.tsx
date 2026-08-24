import { useMemo, useState } from 'react';
import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  Card,
  Collapse,
  Group,
  Loader,
  Modal,
  NumberInput,
  Paper,
  SegmentedControl,
  Stack,
  Switch,
  Text,
  TextInput,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconAlertCircle,
  IconChevronDown,
  IconDeviceFloppy,
  IconPizza,
  IconPlus,
  IconTrash,
} from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/ui/PageHeader';
import { PizzaParticipationForm } from '../../components/events/PizzaParticipationForm';
import {
  useCreateEvent,
  useCreatePizzaParticipation,
  useFlavors,
  useManageableFlavors,
  usePreferenceQuestions,
} from '../../hooks';
import { useSession } from '../../contexts/session-context';
import type {
  CreatePizzaEventRequest,
  EventDetail,
  PizzaFlavor,
} from '../../types/api';

const DEFAULT_AVG_PRICE = 60;
const DEFAULT_SLICES = 8;
const DEFAULT_MAX_FLAVORS = 3;

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Rascunho' },
  { value: 'OPEN', label: 'Aberta' },
];

interface ExtraFlavor {
  name: string;
  isSweet: boolean;
}

export function PizzaRoundFormPage() {
  const navigate = useNavigate();
  const { isAdmin, isOrganizer, refreshSession } = useSession();
  const createEvent = useCreateEvent();

  const [name, setName] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [status, setStatus] = useState('OPEN');
  const [maxFlavors, setMaxFlavors] = useState(DEFAULT_MAX_FLAVORS);
  const [slices, setSlices] = useState(DEFAULT_SLICES);
  const [avgPrice, setAvgPrice] = useState<number>(DEFAULT_AVG_PRICE);
  const [pixKey, setPixKey] = useState('');
  const [pixQrUrl, setPixQrUrl] = useState('');
  const [extras, setExtras] = useState<ExtraFlavor[]>([]);
  const [willParticipate, setWillParticipate] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  // Evento recém-criado → abre o modal de participação do organizador (RP3 RN6).
  const [createdEvent, setCreatedEvent] = useState<EventDetail | null>(null);

  const addExtra = () =>
    setExtras((current) => [...current, { name: '', isSweet: false }]);
  const updateExtra = (index: number, patch: Partial<ExtraFlavor>) =>
    setExtras((current) =>
      current.map((extra, i) => (i === index ? { ...extra, ...patch } : extra)),
    );
  const removeExtra = (index: number) =>
    setExtras((current) => current.filter((_, i) => i !== index));

  const handleSubmit = async () => {
    setFormError(null);
    if (name.trim().length < 2) {
      setFormError('Dê um nome à rodada (mín. 2 caracteres).');
      return;
    }
    if (!startsAt || !endsAt) {
      setFormError('Informe início e horário-limite para entrar.');
      return;
    }
    const startIso = new Date(startsAt).toISOString();
    const endIso = new Date(endsAt).toISOString();
    if (new Date(endIso) <= new Date(startIso)) {
      setFormError('O horário-limite deve ser após o início.');
      return;
    }
    if (pixKey.trim().length === 0) {
      setFormError('Informe a chave PIX da rodada (o dinheiro vai para você).');
      return;
    }
    const cleanExtras = extras
      .map((extra) => ({ name: extra.name.trim(), isSweet: extra.isSweet }))
      .filter((extra) => extra.name.length >= 2);

    const payload: CreatePizzaEventRequest = {
      kind: 'PIZZA_SPLIT',
      name: name.trim(),
      startsAt: startIso,
      endsAt: endIso,
      status: status as CreatePizzaEventRequest['status'],
      maxFlavorsPerOrder: maxFlavors,
      slicesPerPizza: slices,
      avgLargePizzaPrice: avgPrice,
      pixKey: pixKey.trim(),
      pixQrUrl: pixQrUrl.trim() || undefined,
      extraFlavors: cleanExtras.length > 0 ? cleanExtras : undefined,
    };

    try {
      const created = await createEvent.mutateAsync(payload);
      // USER recém-promovido a ORGANIZER: renova a sessão p/ o papel valer já.
      if (!isAdmin && !isOrganizer) {
        try {
          await refreshSession();
        } catch {
          // se falhar, o papel vale no próximo refresh automático
        }
      }
      if (willParticipate) {
        setCreatedEvent(created);
      } else {
        navigate(`/painel/rodadas/${created.id}`);
      }
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Não foi possível criar a rodada.',
      );
    }
  };

  return (
    <>
      <PageHeader
        title="Criar racha de pizza"
        backTo="/criar"
        backLabel="Tipos de rodada"
      />

      <Stack gap="lg" maw={640}>
        {formError && (
          <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
            {formError}
          </Alert>
        )}

        <Card withBorder radius="lg" padding="lg">
          <Stack gap="md">
            <TextInput
              label="Nome da rodada"
              placeholder="Ex.: Sexta da pizza"
              value={name}
              onChange={(e) => setName(e.currentTarget.value)}
              required
            />
            <Group grow>
              <TextInput
                label="Início"
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.currentTarget.value)}
                required
              />
              <TextInput
                label="Horário-limite para entrar"
                type="datetime-local"
                value={endsAt}
                onChange={(e) => setEndsAt(e.currentTarget.value)}
                required
              />
            </Group>
            <div>
              <Title order={6} mb={6} fw={600}>
                Status
              </Title>
              <SegmentedControl
                value={status}
                onChange={setStatus}
                data={STATUS_OPTIONS}
              />
            </div>
          </Stack>
        </Card>

        <Card withBorder radius="lg" padding="lg">
          <Stack gap="md">
            <Title order={5}>Como o racha vai funcionar</Title>
            <Group grow align="flex-start">
              <NumberInput
                label="Sabores por pessoa"
                description="Quantos cada um pode votar"
                value={maxFlavors}
                onChange={(v) => setMaxFlavors(typeof v === 'number' ? v : DEFAULT_MAX_FLAVORS)}
                min={2}
                max={10}
                clampBehavior="strict"
                allowDecimal={false}
              />
              <NumberInput
                label="Fatias por pizza"
                value={slices}
                onChange={(v) => setSlices(typeof v === 'number' ? v : DEFAULT_SLICES)}
                min={1}
                max={24}
                clampBehavior="strict"
                allowDecimal={false}
              />
            </Group>
            <NumberInput
              label="Valor médio da pizza grande (R$)"
              description="Usado só para estimar — o valor real você registra depois."
              value={avgPrice}
              onChange={(v) => setAvgPrice(typeof v === 'number' ? v : 0)}
              min={1}
              decimalScale={2}
              prefix="R$ "
              thousandSeparator="."
              decimalSeparator=","
              maw={280}
            />
          </Stack>
        </Card>

        <Card withBorder radius="lg" padding="lg">
          <Stack gap="md">
            <Title order={5}>Recebimento (PIX)</Title>
            <Text c="dimmed" fz="sm">
              O dinheiro do racha vai para você. Informe sua chave PIX (e, se quiser,
              a URL de uma imagem com o QR Code).
            </Text>
            <TextInput
              label="Chave PIX"
              placeholder="email, telefone, CPF ou chave aleatória"
              value={pixKey}
              onChange={(e) => setPixKey(e.currentTarget.value)}
              required
            />
            <TextInput
              label="URL do QR Code (opcional)"
              placeholder="https://..."
              value={pixQrUrl}
              onChange={(e) => setPixQrUrl(e.currentTarget.value)}
            />
          </Stack>
        </Card>

        <Card withBorder radius="lg" padding="lg">
          <Stack gap="md">
            <Title order={5}>Sabores da rodada</Title>
            <Text c="dimmed" fz="sm">
              Os sabores padrão já entram automaticamente. Confira a lista abaixo
              antes de cadastrar extras — não precisa repetir o que já existe.
            </Text>

            <IncludedDefaultFlavors />

            <div>
              <Text fw={500} fz="sm" mb={4}>
                Sabores extras desta rodada (opcional)
              </Text>
              <Text c="dimmed" fz="sm" mb="sm">
                Só os sabores "a mais" que não estão na lista acima.
              </Text>
            </div>
            {extras.map((extra, index) => (
              <Group key={index} align="flex-end" wrap="nowrap">
                <TextInput
                  flex={1}
                  placeholder="Nome do sabor"
                  value={extra.name}
                  onChange={(e) => updateExtra(index, { name: e.currentTarget.value })}
                />
                <Switch
                  label="Doce"
                  checked={extra.isSweet}
                  onChange={(e) => updateExtra(index, { isSweet: e.currentTarget.checked })}
                />
                <ActionIcon
                  variant="subtle"
                  color="red"
                  onClick={() => removeExtra(index)}
                  aria-label="Remover sabor"
                >
                  <IconTrash size={18} />
                </ActionIcon>
              </Group>
            ))}
            <Button
              variant="light"
              color="grape"
              leftSection={<IconPlus size={16} />}
              onClick={addExtra}
              w="fit-content"
            >
              Adicionar sabor extra
            </Button>
          </Stack>
        </Card>

        <Card withBorder radius="lg" padding="lg">
          <Switch
            label="Vou participar também"
            description="Abre o formulário para você votar e entrar no racha logo após criar."
            checked={willParticipate}
            onChange={(e) => setWillParticipate(e.currentTarget.checked)}
          />
        </Card>

        <Group justify="flex-end">
          <Button variant="default" onClick={() => navigate(-1)} disabled={createEvent.isPending}>
            Cancelar
          </Button>
          <Button
            leftSection={<IconDeviceFloppy size={18} />}
            onClick={handleSubmit}
            loading={createEvent.isPending}
            color="grape"
          >
            Criar racha
          </Button>
        </Group>
      </Stack>

      {createdEvent && (
        <OrganizerParticipationModal
          event={createdEvent}
          onDone={() => navigate(`/painel/rodadas/${createdEvent.id}`)}
        />
      )}
    </>
  );
}

/**
 * Lista colapsável dos sabores padrão que já entram em toda rodada de racha.
 * Dá visibilidade antes de cadastrar extras (evita repetir o que já existe).
 * Usa `/flavors/manage`, que retorna os globais mesmo sem evento criado.
 */
function IncludedDefaultFlavors() {
  const flavors = useManageableFlavors();
  const [opened, { toggle }] = useDisclosure(false);

  const globals = useMemo(
    () => (flavors.data ?? []).filter((flavor) => flavor.isGlobal),
    [flavors.data],
  );
  const savory = useMemo(() => globals.filter((f) => !f.isSweet), [globals]);
  const sweet = useMemo(() => globals.filter((f) => f.isSweet), [globals]);

  if (flavors.isLoading) {
    return (
      <Group gap="xs" c="dimmed">
        <Loader size="xs" color="grape" />
        <Text fz="sm">Carregando sabores já incluídos…</Text>
      </Group>
    );
  }

  if (flavors.isError || globals.length === 0) {
    return (
      <Text fz="sm" c="dimmed">
        Os sabores padrão entram automaticamente nesta rodada.
      </Text>
    );
  }

  return (
    <div>
      <UnstyledButton onClick={toggle} w="100%" aria-expanded={opened}>
        <Paper withBorder radius="md" px="md" py="xs" bg="var(--mantine-color-gray-0)">
          <Group justify="space-between" wrap="nowrap">
            <Group gap="xs" wrap="nowrap" c="dimmed">
              <IconPizza size={18} />
              <Text fz="sm" c="dark">
                {globals.length} sabores já entram nesta rodada
              </Text>
            </Group>
            <IconChevronDown
              size={18}
              style={{
                transform: opened ? 'rotate(180deg)' : 'none',
                transition: 'transform 150ms ease',
              }}
            />
          </Group>
        </Paper>
      </UnstyledButton>
      <Collapse expanded={opened}>
        <Stack gap="sm" pt="sm">
          {savory.length > 0 && (
            <FlavorBadgeGroup label="Salgados" flavors={savory} color="grape" />
          )}
          {sweet.length > 0 && (
            <FlavorBadgeGroup label="Doces" flavors={sweet} color="pink" />
          )}
        </Stack>
      </Collapse>
    </div>
  );
}

function FlavorBadgeGroup({
  label,
  flavors,
  color,
}: {
  label: string;
  flavors: PizzaFlavor[];
  color: string;
}) {
  return (
    <div>
      <Text fz="xs" c="dimmed" tt="uppercase" mb={6}>
        {label} · {flavors.length}
      </Text>
      <Group gap={6}>
        {flavors.map((flavor) => (
          <Badge key={flavor.id} variant="light" color={color} radius="sm">
            {flavor.name}
          </Badge>
        ))}
      </Group>
    </div>
  );
}

/** RP3 RN6 — modal de participação do organizador logo após criar o racha. */
function OrganizerParticipationModal({
  event,
  onDone,
}: {
  event: EventDetail;
  onDone: () => void;
}) {
  const flavors = useFlavors(event.id);
  const questions = usePreferenceQuestions();
  const createParticipation = useCreatePizzaParticipation();
  const [error, setError] = useState<string | null>(null);

  const maxFlavors = event.pizza?.maxFlavorsPerOrder ?? DEFAULT_MAX_FLAVORS;

  const handleSubmit = async (payload: {
    flavorIds: string[];
    slicesWanted: number;
    answers: { questionId: string; answer: boolean }[];
  }) => {
    setError(null);
    try {
      await createParticipation.mutateAsync({ eventId: event.id, ...payload });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar.');
    }
  };

  return (
    <Modal
      opened
      onClose={onDone}
      title="Sua participação no racha"
      size="lg"
      closeOnClickOutside={false}
    >
      <Stack gap="md">
        <Text c="dimmed" fz="sm">
          Vote nos sabores que você toparia e diga quantas fatias costuma comer.
          Você pode pular e participar depois.
        </Text>
        <PizzaParticipationForm
          flavors={flavors.data ?? []}
          questions={questions.data ?? []}
          maxFlavors={maxFlavors}
          maxSlices={event.maxItemsPerOrder}
          pending={createParticipation.isPending}
          error={error}
          submitLabel="Entrar no racha"
          onSubmit={handleSubmit}
          onCancel={onDone}
        />
      </Stack>
    </Modal>
  );
}
