import { useState } from 'react';
import {
  Alert,
  Anchor,
  Avatar,
  Badge,
  Button,
  Card,
  Divider,
  FileInput,
  Group,
  NumberInput,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { BarChart, DonutChart } from '@mantine/charts';
import {
  IconAlertCircle,
  IconCandy,
  IconCash,
  IconCheck,
  IconLock,
  IconPaperclip,
  IconPizza,
  IconReceipt2,
  IconUsers,
} from '@tabler/icons-react';
import { DataState } from '../ui/DataState';
import { EmptyState } from '../ui/EmptyState';
import { Money } from '../ui/Money';
import { PaymentStatusBadge } from '../ui/StatusBadges';
import { useConfirm } from '../../contexts/confirm-context';
import {
  useCancelByOrganizer,
  useConfirmPayment,
  useEventDashboard,
  useLockChoices,
  useRegisterCost,
} from '../../hooks';
import { initials } from '../../utils/format';
import type { PizzaDashboard } from '../../types/api';

function phaseLabel(event: PizzaDashboard['event']): { label: string; color: string } {
  if (event.status === 'CLOSED') return { label: 'Liquidada', color: 'green' };
  if (event.costRegisteredAt) return { label: 'Cobrança aberta', color: 'orange' };
  if (event.choicesLockedAt) return { label: 'Escolhas fechadas', color: 'grape' };
  return { label: 'Coletando', color: 'blue' };
}

/** RP6/RP9/RP10 — dashboard de recomendação + fechar escolhas + custo/rateio. */
export function PizzaDashboardPanel({ eventId }: { eventId: string }) {
  const dash = useEventDashboard(eventId);
  const lock = useLockChoices(eventId);
  const cost = useRegisterCost(eventId);
  const confirm = useConfirm();

  const [actualCost, setActualCost] = useState<number | string>('');
  const [evidence, setEvidence] = useState<File | null>(null);

  const handleLock = async () => {
    const ok = await confirm({
      title: 'Fechar as escolhas?',
      message:
        'Isso trava novas entradas e edições. Faça isso quando for comprar. Confira antes se todo mundo que entrou vai participar de fato.',
      confirmLabel: 'Fechar escolhas',
      confirmColor: 'grape',
      icon: <IconLock size={24} />,
    });
    if (ok) lock.mutate();
  };

  const handleCost = async () => {
    const value = typeof actualCost === 'number' ? actualCost : Number(actualCost);
    if (!value || value <= 0) return;
    const ok = await confirm({
      title: 'Registrar custo e ratear?',
      message:
        'O custo será dividido igualmente entre os participantes e cada um receberá o valor a pagar. Confirme que cancelou quem não participou.',
      confirmLabel: 'Registrar e ratear',
      confirmColor: 'orange',
      icon: <IconCash size={24} />,
    });
    if (ok) cost.mutate({ actualTotalCost: value, evidence });
  };

  return (
    <DataState
      isLoading={dash.isLoading}
      isError={dash.isError}
      error={dash.error}
      onRetry={dash.refetch}
    >
      {dash.data && (
        <Stack gap="xl">
          <Overview data={dash.data} />

          <CostSection
            data={dash.data}
            actualCost={actualCost}
            setActualCost={setActualCost}
            evidence={evidence}
            setEvidence={setEvidence}
            onLock={handleLock}
            onCost={handleCost}
            locking={lock.isPending}
            costing={cost.isPending}
            costError={cost.error}
          />

          <FlavorChart data={dash.data} />
          <PreferencesCharts data={dash.data} />
        </Stack>
      )}
    </DataState>
  );
}

function Overview({ data }: { data: PizzaDashboard }) {
  const phase = phaseLabel(data.event);
  const settled = data.event.costRegisteredAt !== null;

  return (
    <section>
      <Group justify="space-between" mb="sm">
        <Title order={4}>Recomendação de compra</Title>
        <Badge color={phase.color} variant="light" size="lg">
          {phase.label}
        </Badge>
      </Group>
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="sm">
        <StatCard label="Participantes" value={String(data.participants)} icon={<IconUsers size={18} />} />
        <StatCard label="Total de fatias" value={String(data.totalSlices)} icon={<IconPizza size={18} />} />
        <StatCard
          label="Pizzas sugeridas"
          value={String(data.recommendedPizzas.total)}
          hint={`${data.recommendedPizzas.savory} salgadas · ${data.recommendedPizzas.sweet} doces`}
        />
        <StatCard
          label={settled ? 'Custo real' : 'Custo estimado'}
          value=""
          money={settled ? data.event.actualTotalCost : data.estimatedTotal}
          approx={!settled}
        />
      </SimpleGrid>
      {!settled && (
        <Text fz="xs" c="dimmed" mt="xs">
          Tudo aproximado (≈) — o valor real é o custo da compra, registrado abaixo.
        </Text>
      )}
    </section>
  );
}

function StatCard({
  label,
  value,
  hint,
  money,
  approx,
  icon,
}: {
  label: string;
  value: string;
  hint?: string;
  money?: string | null;
  approx?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <Paper withBorder radius="md" p="md">
      <Group gap={6} c="dimmed" mb={4}>
        {icon}
        <Text fz="xs" c="dimmed" truncate>
          {label}
        </Text>
      </Group>
      {money !== undefined ? (
        <Group gap={4} align="baseline">
          {approx && <Text c="dimmed">≈</Text>}
          {money ? <Money fw={800} fz={24} value={money} /> : <Text fw={800} fz={24}>—</Text>}
        </Group>
      ) : (
        <Text fw={800} fz={28} lh={1}>
          {value}
        </Text>
      )}
      {hint && (
        <Text fz="xs" c="dimmed" mt={2}>
          {hint}
        </Text>
      )}
    </Paper>
  );
}

function CostSection({
  data,
  actualCost,
  setActualCost,
  evidence,
  setEvidence,
  onLock,
  onCost,
  locking,
  costing,
  costError,
}: {
  data: PizzaDashboard;
  actualCost: number | string;
  setActualCost: (v: number | string) => void;
  evidence: File | null;
  setEvidence: (f: File | null) => void;
  onLock: () => void;
  onCost: () => void;
  locking: boolean;
  costing: boolean;
  costError: unknown;
}) {
  const locked = data.event.choicesLockedAt !== null;
  const settled = data.event.costRegisteredAt !== null;

  return (
    <Card withBorder radius="lg" padding="lg">
      <Stack gap="md">
        <Title order={5}>Fechar e cobrar</Title>

        <Alert color="yellow" variant="light" icon={<IconAlertCircle size={18} />}>
          Antes de registrar a compra, confira os pedidos. Se alguém não participou
          de fato, cancele o pedido na aba <strong>Pedidos</strong> para o rateio
          sair certo.
        </Alert>

        {!locked && (
          <Button
            variant="light"
            color="grape"
            leftSection={<IconLock size={16} />}
            onClick={onLock}
            loading={locking}
            w="fit-content"
          >
            Fechar escolhas
          </Button>
        )}
        {locked && !settled && (
          <Text fz="sm" c="dimmed">
            ✓ Escolhas fechadas. Agora registre o custo real da compra.
          </Text>
        )}

        {costError != null && (
          <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
            {costError instanceof Error ? costError.message : 'Não foi possível registrar.'}
          </Alert>
        )}

        <Group align="flex-end" wrap="wrap">
          <NumberInput
            label="Custo real total (R$)"
            value={actualCost}
            onChange={setActualCost}
            min={0}
            decimalScale={2}
            prefix="R$ "
            thousandSeparator="."
            decimalSeparator=","
            w={200}
          />
          <FileInput
            label="Evidência (opcional)"
            placeholder="Comprovante/nota"
            accept="image/png,image/jpeg"
            value={evidence}
            onChange={setEvidence}
            leftSection={<IconPaperclip size={16} />}
            clearable
            w={240}
          />
          <Button
            leftSection={<IconCash size={16} />}
            onClick={onCost}
            loading={costing}
            color="orange"
          >
            {settled ? 'Atualizar custo' : 'Registrar e ratear'}
          </Button>
        </Group>

        {settled && data.event.costEvidenceUrl && (
          <Anchor href={data.event.costEvidenceUrl} target="_blank" fz="sm">
            Ver evidência anexada
          </Anchor>
        )}
      </Stack>
    </Card>
  );
}

function FlavorChart({ data }: { data: PizzaDashboard }) {
  if (data.flavorVotes.length === 0) {
    return null;
  }
  const chartData = data.flavorVotes.map((flavor) => ({
    flavor: flavor.name,
    Votos: flavor.votes,
  }));

  return (
    <section>
      <Title order={4} mb="sm">
        Sabores mais pedidos
      </Title>
      <Card withBorder radius="lg" padding="lg">
        <BarChart
          h={Math.max(220, chartData.length * 38)}
          data={chartData}
          dataKey="flavor"
          orientation="vertical"
          series={[{ name: 'Votos', color: 'grape.6' }]}
          gridAxis="none"
          withYAxis
          yAxisProps={{ width: 110 }}
          barProps={{ radius: 4 }}
        />
        <Group gap="md" mt="sm">
          {data.flavorVotes
            .filter((f) => f.suggestedPizzas > 0)
            .map((flavor) => (
              <Badge
                key={flavor.flavorId}
                variant="light"
                color={flavor.isSweet ? 'pink' : 'grape'}
                leftSection={flavor.isSweet ? <IconCandy size={12} /> : <IconPizza size={12} />}
              >
                {flavor.name}: ~{flavor.suggestedPizzas} pizza(s)
              </Badge>
            ))}
        </Group>
      </Card>
    </section>
  );
}

function PreferencesCharts({ data }: { data: PizzaDashboard }) {
  const answered = data.preferences.filter((pref) => pref.yes + pref.no > 0);
  if (answered.length === 0) {
    return null;
  }

  return (
    <section>
      <Title order={4} mb="sm">
        Preferências
      </Title>
      <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
        {answered.map((pref) => (
          <Card key={pref.key} withBorder radius="lg" padding="lg">
            <Text fw={600} fz="sm" mb="sm" ta="center">
              {pref.text}
            </Text>
            <DonutChart
              size={140}
              thickness={22}
              mx="auto"
              data={[
                { name: 'Sim', value: pref.yes, color: 'teal.6' },
                { name: 'Não', value: pref.no, color: 'gray.4' },
              ]}
            />
            <Text ta="center" fz="sm" mt="sm" c="dimmed">
              {pref.yes} sim · {pref.no} não
              {pref.suggestion !== null && pref.suggestion > 0 && (
                <Text span fw={600} c="dark">
                  {' '}
                  · sugestão ~{pref.suggestion}
                </Text>
              )}
            </Text>
          </Card>
        ))}
      </SimpleGrid>
    </section>
  );
}

/** RP11 — pendências do racha: amountDue, confirmar pagamento, cancelar pedido. */
export function PizzaOrdersPanel({ eventId }: { eventId: string }) {
  const dash = useEventDashboard(eventId);
  const confirmPayment = useConfirmPayment(eventId);
  const cancel = useCancelByOrganizer(eventId);
  const confirm = useConfirm();

  const handleConfirm = async (orderId: string, name: string) => {
    const ok = await confirm({
      title: 'Confirmar pagamento?',
      message: (
        <>
          Confirme que o pagamento de <b>{name}</b> foi recebido. Não dá para desfazer.
        </>
      ),
      confirmLabel: 'Confirmar pagamento',
      confirmColor: 'teal',
      icon: <IconCheck size={24} />,
    });
    if (ok) confirmPayment.mutate(orderId);
  };

  const handleCancel = async (orderId: string, name: string) => {
    const ok = await confirm({
      title: 'Cancelar este pedido?',
      message: (
        <>
          O pedido de <b>{name}</b> sai do racha. Se o custo já foi registrado e
          ninguém pagou, o rateio é recalculado.
        </>
      ),
      confirmLabel: 'Cancelar pedido',
      danger: true,
    });
    if (ok) cancel.mutate(orderId);
  };

  const mutationError = confirmPayment.error ?? cancel.error;

  return (
    <DataState
      isLoading={dash.isLoading}
      isError={dash.isError}
      error={dash.error}
      onRetry={dash.refetch}
    >
      {dash.data && (
        <Stack gap="lg">
          {mutationError != null && (
            <Alert
              color="red"
              variant="light"
              icon={<IconAlertCircle size={18} />}
              withCloseButton
              onClose={() => {
                confirmPayment.reset();
                cancel.reset();
              }}
            >
              {mutationError instanceof Error
                ? mutationError.message
                : 'Não foi possível concluir a ação.'}
            </Alert>
          )}

          {dash.data.byPerson.length > 0 ? (
            dash.data.byPerson.map((person) => (
              <Card key={person.orderId} withBorder radius="lg" padding="md">
                <Group justify="space-between" wrap="wrap" gap="xs">
                  <Group gap="sm" wrap="nowrap">
                    <Avatar color="grape" radius="xl">
                      {initials(person.user.fullName)}
                    </Avatar>
                    <div style={{ minWidth: 0 }}>
                      <Text fw={600} truncate>
                        {person.user.fullName}
                      </Text>
                      <Text fz="xs" c="dimmed" truncate>
                        {person.slicesWanted ?? '—'} fatias · {person.user.email}
                      </Text>
                    </div>
                  </Group>
                  <Group gap="xs" align="center">
                    {person.amountDue && (
                      <Money fw={700} fz="lg" value={person.amountDue} />
                    )}
                    <PaymentStatusBadge status={person.paymentStatus} />
                  </Group>
                </Group>
                <Divider my="sm" />
                <Group gap="xs">
                  {person.flavors.map((flavor) => (
                    <Badge
                      key={flavor.id}
                      variant="light"
                      color={flavor.isSweet ? 'pink' : 'gray'}
                      size="sm"
                    >
                      {flavor.name}
                    </Badge>
                  ))}
                </Group>
                <Group justify="flex-end" gap="xs" mt="sm">
                  {person.paymentStatus !== 'PAID' && (
                    <Button
                      size="xs"
                      variant="light"
                      color="teal"
                      leftSection={<IconCheck size={14} />}
                      onClick={() => handleConfirm(person.orderId, person.user.fullName)}
                      loading={
                        confirmPayment.isPending &&
                        confirmPayment.variables === person.orderId
                      }
                    >
                      Confirmar pagamento
                    </Button>
                  )}
                  <Button
                    size="xs"
                    variant="subtle"
                    color="red"
                    onClick={() => handleCancel(person.orderId, person.user.fullName)}
                    loading={cancel.isPending && cancel.variables === person.orderId}
                  >
                    Cancelar
                  </Button>
                </Group>
              </Card>
            ))
          ) : (
            <EmptyState
              icon={<IconReceipt2 size={28} />}
              title="Ninguém entrou ainda"
              description="As participações no racha aparecem aqui."
            />
          )}
        </Stack>
      )}
    </DataState>
  );
}
