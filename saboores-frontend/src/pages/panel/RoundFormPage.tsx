import { useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Group,
  NumberInput,
  SegmentedControl,
  Select,
  Stack,
  Switch,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { IconAlertCircle, IconDeviceFloppy } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../../components/ui/PageHeader';
import { FullPageLoader } from '../../components/ui/FullPageLoader';
import { TypeItemsEditor } from '../../components/panel/TypeItemsEditor';
import { makeItemDraft, type ItemDraft } from '../../components/panel/itemDraft';
import { useCreateEvent, useEvent, useTypes, useUpdateEvent } from '../../hooks';
import { useSession } from '../../contexts/session-context';
import type {
  CreateEventRequest,
  EventStatus,
  UpdateEventRequest,
} from '../../types/api';

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Rascunho' },
  { value: 'OPEN', label: 'Aberta' },
  { value: 'CLOSED', label: 'Encerrada' },
];

function pad(n: number) {
  return String(n).padStart(2, '0');
}

/** ISO → valor de <input type="datetime-local"> (horário local). */
function toLocalInput(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

export function RoundFormPage() {
  const { eventId } = useParams();
  const isEdit = Boolean(eventId);
  const navigate = useNavigate();
  const { isAdmin, isOrganizer, refreshSession } = useSession();

  const eventQuery = useEvent(eventId);
  const typesQuery = useTypes();
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent(eventId ?? '');

  const [name, setName] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [status, setStatus] = useState<EventStatus>('OPEN');
  const [typeMode, setTypeMode] = useState<'existing' | 'new'>('new');
  const [typeId, setTypeId] = useState<string | null>(null);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeDescription, setNewTypeDescription] = useState('');
  const [items, setItems] = useState<ItemDraft[]>([makeItemDraft()]);
  const [pixKey, setPixKey] = useState('');
  const [pixQrUrl, setPixQrUrl] = useState('');
  const [hasFee, setHasFee] = useState(false);
  const [feeAmount, setFeeAmount] = useState<number>(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [loadedEventId, setLoadedEventId] = useState<string | null>(null);

  // Na edição de um racha esta página só mexe em nome/datas/status.
  const isPizza = isEdit && eventQuery.data?.kind === 'PIZZA_SPLIT';

  // Pré-preenche em modo edição quando a rodada carrega (ajuste de estado em
  // render, guardado por id — padrão React p/ inicializar a partir de dados async).
  if (isEdit && eventQuery.data && loadedEventId !== eventQuery.data.id) {
    setLoadedEventId(eventQuery.data.id);
    setName(eventQuery.data.title);
    setStartsAt(toLocalInput(eventQuery.data.startsAt));
    setEndsAt(toLocalInput(eventQuery.data.endsAt));
    setStatus(eventQuery.data.status);
    setPixKey(eventQuery.data.pixKey ?? '');
    setPixQrUrl(eventQuery.data.pixQrUrl ?? '');
    setHasFee(eventQuery.data.serviceFee !== null);
    setFeeAmount(
      eventQuery.data.serviceFee ? Number(eventQuery.data.serviceFee) : 0,
    );
  }

  const typeOptions = useMemo(
    () => (typesQuery.data ?? []).map((t) => ({ value: t.id, label: t.title })),
    [typesQuery.data],
  );

  const isPending = createEvent.isPending || updateEvent.isPending;

  if (isEdit && eventQuery.isLoading) {
    return <FullPageLoader />;
  }

  const handleSubmit = async () => {
    setFormError(null);

    if (name.trim().length < 2) {
      setFormError('Dê um nome à rodada (mín. 2 caracteres).');
      return;
    }
    if (!startsAt || !endsAt) {
      setFormError('Informe início e término da rodada.');
      return;
    }
    const startIso = new Date(startsAt).toISOString();
    const endIso = new Date(endsAt).toISOString();
    if (new Date(endIso) <= new Date(startIso)) {
      setFormError('O término deve ser após o início.');
      return;
    }
    if (!isPizza && hasFee && feeAmount <= 0) {
      setFormError('Informe o valor da taxa de serviço (maior que zero).');
      return;
    }

    if (isEdit) {
      const payload: UpdateEventRequest = {
        name: name.trim(),
        startsAt: startIso,
        endsAt: endIso,
        status,
      };
      // PIX e taxa da encomenda (o racha edita a própria config em outro fluxo).
      if (!isPizza) {
        if (pixKey.trim()) payload.pixKey = pixKey.trim();
        if (pixQrUrl.trim()) payload.pixQrUrl = pixQrUrl.trim();
        payload.hasServiceFee = hasFee;
        if (hasFee) payload.serviceFeeAmount = feeAmount;
      }
      try {
        await updateEvent.mutateAsync(payload);
        navigate(`/painel/rodadas/${eventId}`);
      } catch (error) {
        setFormError(
          error instanceof Error ? error.message : 'Não foi possível salvar.',
        );
      }
      return;
    }

    if (pixKey.trim().length === 0) {
      setFormError('Informe a chave PIX da rodada (o dinheiro vai para você).');
      return;
    }

    // Criação: monta o tipo (existente ou novo).
    const payload: CreateEventRequest = {
      name: name.trim(),
      startsAt: startIso,
      endsAt: endIso,
      status,
      pixKey: pixKey.trim(),
      pixQrUrl: pixQrUrl.trim() || undefined,
      hasServiceFee: hasFee,
      serviceFeeAmount: hasFee ? feeAmount : undefined,
    };

    if (typeMode === 'existing') {
      if (!typeId) {
        setFormError('Escolha um tipo existente ou crie um novo.');
        return;
      }
      payload.typeId = typeId;
    } else {
      if (newTypeName.trim().length < 2) {
        setFormError('Dê um nome ao tipo (mín. 2 caracteres).');
        return;
      }
      const cleanItems = items
        .map((i) => ({ name: i.name.trim(), price: Number(i.price) }))
        .filter((i) => i.name.length > 0);
      if (cleanItems.length === 0) {
        setFormError('Inclua ao menos um item com nome.');
        return;
      }
      if (cleanItems.some((i) => !Number.isFinite(i.price) || i.price <= 0)) {
        setFormError('Todo item precisa de um preço maior que zero.');
        return;
      }
      payload.newType = {
        name: newTypeName.trim(),
        description: newTypeDescription.trim() || undefined,
        items: cleanItems,
      };
    }

    try {
      const created = await createEvent.mutateAsync(payload);
      // USER recém-promovido a ORGANIZER: renova a sessão p/ o papel valer já.
      if (!isAdmin && !isOrganizer) {
        try {
          await refreshSession();
        } catch {
          // se o refresh falhar, o papel vale no próximo refresh automático
        }
      }
      navigate(`/painel/rodadas/${created.id}`);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Não foi possível criar a rodada.',
      );
    }
  };

  return (
    <>
      <PageHeader
        title={isEdit ? 'Editar rodada' : 'Criar encomenda'}
        backTo={isEdit ? `/painel/rodadas/${eventId}` : '/criar'}
        backLabel={isEdit ? 'Rodada' : 'Tipos de rodada'}
      />

      <Stack gap="lg" maw={620}>
        {formError && (
          <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
            {formError}
          </Alert>
        )}

        <Card withBorder radius="lg" padding="lg">
          <Stack gap="md">
            <TextInput
              label="Nome da rodada"
              placeholder="Ex.: Rodada de Junho"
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
                label="Término"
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
                onChange={(v) => setStatus(v as EventStatus)}
                data={STATUS_OPTIONS}
              />
            </div>
          </Stack>
        </Card>

        {!isPizza && (
          <>
            <Card withBorder radius="lg" padding="lg">
              <Stack gap="md">
                <Title order={5}>Taxa de serviço</Title>
                <Switch
                  label="Cobrar taxa de serviço por pedido"
                  description="A taxa aparece separada do subtotal no carrinho e nos resumos de pagamento."
                  checked={hasFee}
                  onChange={(e) => setHasFee(e.currentTarget.checked)}
                />
                {hasFee && (
                  <NumberInput
                    label="Valor da taxa (R$)"
                    description="Cobrada uma vez por pedido, somada ao total."
                    value={feeAmount}
                    onChange={(v) => setFeeAmount(typeof v === 'number' ? v : 0)}
                    min={0.01}
                    decimalScale={2}
                    prefix="R$ "
                    thousandSeparator="."
                    decimalSeparator=","
                    maw={280}
                    required
                  />
                )}
              </Stack>
            </Card>

            <Card withBorder radius="lg" padding="lg">
              <Stack gap="md">
                <Title order={5}>Recebimento (PIX)</Title>
                <Text c="dimmed" fz="sm">
                  Os pagamentos vão para você. Informe sua chave PIX (e, se quiser,
                  a URL de uma imagem com o QR Code).
                </Text>
                <TextInput
                  label="Chave PIX"
                  placeholder="email, telefone, CPF ou chave aleatória"
                  value={pixKey}
                  onChange={(e) => setPixKey(e.currentTarget.value)}
                  required={!isEdit}
                />
                <TextInput
                  label="URL do QR Code (opcional)"
                  placeholder="https://..."
                  value={pixQrUrl}
                  onChange={(e) => setPixQrUrl(e.currentTarget.value)}
                />
              </Stack>
            </Card>
          </>
        )}

        {!isEdit && (
          <Card withBorder radius="lg" padding="lg">
            <Stack gap="md">
              <Title order={5}>Tipo da rodada</Title>
              <SegmentedControl
                value={typeMode}
                onChange={(v) => setTypeMode(v as 'existing' | 'new')}
                data={[
                  { value: 'existing', label: 'Usar tipo existente' },
                  { value: 'new', label: 'Criar tipo novo' },
                ]}
              />

              {typeMode === 'existing' ? (
                <Select
                  label="Tipo"
                  placeholder={
                    typesQuery.isLoading ? 'Carregando...' : 'Selecione um tipo'
                  }
                  data={typeOptions}
                  value={typeId}
                  onChange={setTypeId}
                  searchable
                  nothingFoundMessage="Nenhum tipo. Crie um novo."
                />
              ) : (
                <Stack gap="md">
                  <TextInput
                    label="Nome do tipo"
                    placeholder="Ex.: Venda de pastéis"
                    value={newTypeName}
                    onChange={(e) => setNewTypeName(e.currentTarget.value)}
                    required
                  />
                  <Textarea
                    label="Descrição (opcional)"
                    placeholder="Detalhes do tipo"
                    value={newTypeDescription}
                    onChange={(e) => setNewTypeDescription(e.currentTarget.value)}
                    autosize
                    minRows={2}
                  />
                  <div>
                    <Title order={6} mb={6} fw={600}>
                      Itens
                    </Title>
                    <TypeItemsEditor items={items} onChange={setItems} />
                  </div>
                </Stack>
              )}
            </Stack>
          </Card>
        )}

        <Group justify="flex-end">
          <Button variant="default" onClick={() => navigate(-1)} disabled={isPending}>
            Cancelar
          </Button>
          <Button
            leftSection={<IconDeviceFloppy size={18} />}
            onClick={handleSubmit}
            loading={isPending}
          >
            {isEdit ? 'Salvar alterações' : 'Criar encomenda'}
          </Button>
        </Group>
      </Stack>
    </>
  );
}
