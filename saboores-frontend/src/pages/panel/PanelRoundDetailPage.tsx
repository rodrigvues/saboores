import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Divider,
  Group,
  Menu,
  Modal,
  Paper,
  SimpleGrid,
  Stack,
  Tabs,
  Text,
  Title,
  UnstyledButton,
} from '@mantine/core';
import {
  IconAlertCircle,
  IconCheck,
  IconChevronRight,
  IconClipboardList,
  IconEdit,
  IconReceipt2,
  IconToolsKitchen2,
  IconTruckDelivery,
  IconUsersGroup,
} from '@tabler/icons-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AdminOrderCard } from '../../components/admin/AdminOrderCard';
import { OrganizersPanel } from '../../components/admin/OrganizersPanel';
import {
  PizzaDashboardPanel,
  PizzaOrdersPanel,
} from '../../components/panel/PizzaManagement';
import { DataState } from '../../components/ui/DataState';
import { EmptyState } from '../../components/ui/EmptyState';
import { Money } from '../../components/ui/Money';
import { PageHeader } from '../../components/ui/PageHeader';
import {
  EventStatusBadge,
  OrderStatusBadge,
  PaymentStatusBadge,
} from '../../components/ui/StatusBadges';
import { useConfirm } from '../../contexts/confirm-context';
import {
  useConfirmPayment,
  useDeliverOrder,
  useEvent,
  useEventOrders,
  useEventSummary,
} from '../../hooks';
import type { SummaryPerson } from '../../types/api';
import { formatEventWindow, initials } from '../../utils/format';

export function PanelRoundDetailPage() {
  const { eventId } = useParams();
  const id = eventId ?? '';
  const event = useEvent(eventId);
  const isPizza = event.data?.kind === 'PIZZA_SPLIT';
  const typeLabel = isPizza ? 'Racha de pizza' : event.data?.type?.title ?? 'Encomenda';

  return (
    <>
      <PageHeader
        title={event.data?.title ?? 'Rodada'}
        backTo="/painel"
        backLabel="Painel"
        description={
          event.data
            ? `${typeLabel} · ${formatEventWindow(event.data.startsAt, event.data.endsAt)}`
            : undefined
        }
        action={
          event.data && (
            <Group gap="sm" wrap="nowrap">
              <EventStatusBadge status={event.data.status} size="lg" />
              <Menu position="bottom-end" withArrow>
                <Menu.Target>
                  <Button variant="light" leftSection={<IconEdit size={16} />}>
                    Editar
                  </Button>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Item
                    component={Link}
                    to={`/painel/rodadas/${id}/editar`}
                    leftSection={<IconEdit size={16} />}
                  >
                    Editar rodada
                  </Menu.Item>
                  {event.data.type && (
                    <Menu.Item
                      component={Link}
                      to={`/painel/tipos/${event.data.type.id}/editar`}
                      leftSection={<IconToolsKitchen2 size={16} />}
                    >
                      Editar tipo e itens
                    </Menu.Item>
                  )}
                </Menu.Dropdown>
              </Menu>
            </Group>
          )
        }
      />

      {isPizza ? (
        <Tabs defaultValue="dashboard" keepMounted={false}>
          <Tabs.List mb="lg">
            <Tabs.Tab value="dashboard" leftSection={<IconClipboardList size={16} />}>
              Dashboard
            </Tabs.Tab>
            <Tabs.Tab value="orders" leftSection={<IconReceipt2 size={16} />}>
              Pedidos
            </Tabs.Tab>
            <Tabs.Tab value="organizers" leftSection={<IconUsersGroup size={16} />}>
              Organizadores
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="dashboard">
            <PizzaDashboardPanel eventId={id} />
          </Tabs.Panel>
          <Tabs.Panel value="orders">
            <PizzaOrdersPanel eventId={id} />
          </Tabs.Panel>
          <Tabs.Panel value="organizers">
            <OrganizersPanel eventId={id} />
          </Tabs.Panel>
        </Tabs>
      ) : (
        <Tabs defaultValue="orders" keepMounted={false}>
          <Tabs.List mb="lg">
            <Tabs.Tab value="orders" leftSection={<IconReceipt2 size={16} />}>
              Pedidos
            </Tabs.Tab>
            <Tabs.Tab value="pickup" leftSection={<IconClipboardList size={16} />}>
              Retirada
            </Tabs.Tab>
            <Tabs.Tab value="organizers" leftSection={<IconUsersGroup size={16} />}>
              Organizadores
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="orders">
            <OrdersPanel eventId={id} />
          </Tabs.Panel>
          <Tabs.Panel value="pickup">
            <PickupPanel eventId={id} />
          </Tabs.Panel>
          <Tabs.Panel value="organizers">
            <OrganizersPanel eventId={id} />
          </Tabs.Panel>
        </Tabs>
      )}
    </>
  );
}

function OrdersPanel({ eventId }: { eventId: string }) {
  const { data, isLoading, isError, error, refetch } = useEventOrders(eventId);
  const confirmPayment = useConfirmPayment(eventId);
  const deliver = useDeliverOrder(eventId);
  const confirm = useConfirm();

  const handleConfirm = async (orderId: string) => {
    const order = data?.find((o) => o.id === orderId);
    const ok = await confirm({
      title: 'Confirmar pagamento?',
      message: (
        <>
          Confirme que o pagamento{order ? <> de <b>{order.user.fullName}</b></> : null}{' '}
          foi recebido. Não dá para desfazer.
        </>
      ),
      confirmLabel: 'Confirmar pagamento',
      cancelLabel: 'Voltar',
      confirmColor: 'teal',
      icon: <IconCheck size={26} />,
    });
    if (ok) confirmPayment.mutate(orderId);
  };

  const handleDeliver = async (orderId: string) => {
    const order = data?.find((o) => o.id === orderId);
    const ok = await confirm({
      title: 'Confirmar entrega?',
      message: (
        <>
          Confirme que o pedido{order ? <> de <b>{order.user.fullName}</b></> : null}{' '}
          foi entregue ao cliente.
        </>
      ),
      confirmLabel: 'Confirmar entrega',
      cancelLabel: 'Voltar',
      confirmColor: 'blue',
      icon: <IconTruckDelivery size={26} />,
    });
    if (ok) deliver.mutate(orderId);
  };

  const mutationError = confirmPayment.error ?? deliver.error;

  return (
    <DataState isLoading={isLoading} isError={isError} error={error} onRetry={refetch}>
      {mutationError && (
        <Alert
          color="red"
          variant="light"
          icon={<IconAlertCircle size={18} />}
          mb="md"
          withCloseButton
          onClose={() => {
            confirmPayment.reset();
            deliver.reset();
          }}
        >
          {mutationError instanceof Error
            ? mutationError.message
            : 'Não foi possível concluir a ação.'}
        </Alert>
      )}

      {data && data.length > 0 ? (
        <Stack gap="lg">
          {data.map((order) => (
            <AdminOrderCard
              key={order.id}
              order={order}
              onConfirm={handleConfirm}
              onDeliver={handleDeliver}
              isConfirming={
                confirmPayment.isPending && confirmPayment.variables === order.id
              }
              isDelivering={deliver.isPending && deliver.variables === order.id}
            />
          ))}
        </Stack>
      ) : (
        <EmptyState
          icon={<IconReceipt2 size={28} />}
          title="Nenhum pedido ainda"
          description="Os pedidos desta rodada aparecerão aqui assim que chegarem."
        />
      )}
    </DataState>
  );
}

function PickupPanel({ eventId }: { eventId: string }) {
  const { data, isLoading, isError, error, refetch } = useEventSummary(eventId);
  const [selected, setSelected] = useState<{ itemId: string; title: string } | null>(
    null,
  );

  return (
    <DataState isLoading={isLoading} isError={isError} error={error} onRetry={refetch}>
      {data && (
        <Stack gap="xl">
          <section>
            <Title order={4} mb="xs">
              Totais por item
            </Title>
            {data.totalsByItem.length > 0 ? (
              <>
                <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="sm">
                  {data.totalsByItem.map((item) => (
                    <UnstyledButton
                      key={item.itemId}
                      onClick={() =>
                        setSelected({ itemId: item.itemId, title: item.title })
                      }
                    >
                      <Paper withBorder radius="md" p="md">
                        <Text fz="xs" c="dimmed" truncate>
                          {item.title}
                        </Text>
                        <Group justify="space-between" align="flex-end" wrap="nowrap">
                          <Text fw={800} fz={28} lh={1}>
                            {item.totalQuantity}
                          </Text>
                          <IconChevronRight size={16} color="var(--mantine-color-gray-5)" />
                        </Group>
                      </Paper>
                    </UnstyledButton>
                  ))}
                </SimpleGrid>
                <Text fz="xs" c="dimmed" mt="xs">
                  Toque em um item para ver quem pediu.
                </Text>
              </>
            ) : (
              <Text c="dimmed" fz="sm">
                Nenhum item em pedidos válidos.
              </Text>
            )}
          </section>

          <section>
            <Group justify="space-between" mb="sm">
              <Title order={4}>Por pessoa</Title>
              <Group gap={6}>
                <Text c="dimmed" fz="sm">
                  Total da rodada:
                </Text>
                <Money fw={800} fz="lg" value={data.grandTotal} />
              </Group>
            </Group>

            {data.byPerson.length > 0 ? (
              <Stack gap="md">
                {data.byPerson.map((person) => (
                  <PersonPickupCard key={person.orderId} person={person} />
                ))}
              </Stack>
            ) : (
              <EmptyState
                icon={<IconClipboardList size={28} />}
                title="Sem pedidos válidos"
                description="Pedidos cancelados ou expirados não entram na retirada."
              />
            )}
          </section>

          <Modal
            opened={selected !== null}
            onClose={() => setSelected(null)}
            title={selected ? `Quem pediu: ${selected.title}` : ''}
            centered
          >
            {selected && (
              <BuyersList byPerson={data.byPerson} itemId={selected.itemId} />
            )}
          </Modal>
        </Stack>
      )}
    </DataState>
  );
}

function PersonPickupCard({ person }: { person: SummaryPerson }) {
  return (
    <Card withBorder radius="lg" padding="md">
      <Group justify="space-between" wrap="wrap" gap="xs">
        <Group gap="sm" wrap="nowrap">
          <Avatar color="saboores" radius="xl">
            {initials(person.user.fullName)}
          </Avatar>
          <div style={{ minWidth: 0 }}>
            <Text fw={600} truncate>
              {person.user.fullName}
            </Text>
            <Text fz="xs" c="dimmed" truncate>
              {person.user.email}
            </Text>
          </div>
        </Group>
        <Group gap="xs">
          <OrderStatusBadge status={person.status} />
          <PaymentStatusBadge status={person.paymentStatus} />
        </Group>
      </Group>
      <Divider my="sm" />
      <Group gap="xs">
        {person.items.map((item) => (
          <Badge key={item.itemId} variant="light" color="gray" size="lg">
            {item.quantity}× {item.title}
          </Badge>
        ))}
      </Group>
    </Card>
  );
}

function BuyersList({
  byPerson,
  itemId,
}: {
  byPerson: SummaryPerson[];
  itemId: string;
}) {
  const buyers = byPerson
    .map((person) => ({
      name: person.user.fullName,
      quantity: person.items.find((item) => item.itemId === itemId)?.quantity ?? 0,
    }))
    .filter((buyer) => buyer.quantity > 0);

  if (buyers.length === 0) {
    return <Text c="dimmed">Ninguém pediu este item em pedidos válidos.</Text>;
  }

  return (
    <Stack gap="xs">
      {buyers.map((buyer) => (
        <Group key={buyer.name} justify="space-between">
          <Text>{buyer.name}</Text>
          <Badge color="saboores" variant="light" size="lg">
            {buyer.quantity}×
          </Badge>
        </Group>
      ))}
    </Stack>
  );
}
