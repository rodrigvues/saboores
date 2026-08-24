import {
  Alert,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  Progress,
  Stack,
  Text,
} from '@mantine/core';
import {
  IconInfoCircle,
  IconShoppingCart,
  IconToolsKitchen2,
} from '@tabler/icons-react';
import { Link, useParams } from 'react-router-dom';
import { EventStatusBadge } from '../components/ui/StatusBadges';
import { DataState } from '../components/ui/DataState';
import { EmptyState } from '../components/ui/EmptyState';
import { MoneyFromCents } from '../components/ui/Money';
import { PageHeader } from '../components/ui/PageHeader';
import { FlavorRow } from '../components/events/FlavorRow';
import { ParticipantsPreview } from '../components/events/ParticipantsPreview';
import { PizzaRoundDetail } from '../components/events/PizzaRoundDetail';
import { MAX_UNITS_PER_ORDER } from '../constants/app';
import { eventStatusMeta } from '../constants/status';
import { useCart } from '../contexts/cart-context';
import { useEvent } from '../hooks';
import { formatEventWindow } from '../utils/format';

export function RoundDetailPage() {
  const { eventId } = useParams();
  const { data: event, isLoading, isError, error, refetch } = useEvent(eventId);
  const cart = useCart();

  const id = eventId ?? '';
  const lines = cart.getLines(id);
  const unitCount = cart.getUnitCount(id);
  const totalCents = cart.getTotalCents(id);
  // Limite por pedido vem da rodada (fallback enquanto carrega).
  const maxUnits = event?.maxItemsPerOrder ?? MAX_UNITS_PER_ORDER;
  const canAdd = unitCount < maxUnits;
  const quantityOf = (itemId: string) =>
    lines.find((line) => line.itemId === itemId)?.quantity ?? 0;

  return (
    <DataState isLoading={isLoading} isError={isError} error={error} onRetry={refetch}>
      {event && event.kind === 'PIZZA_SPLIT' && <PizzaRoundDetail event={event} />}

      {event &&
        event.kind !== 'PIZZA_SPLIT' &&
        (() => {
          const isOpen = event.status === 'OPEN';
          const activeFlavors = event.flavors.filter((flavor) => flavor.active);

          return (
            <>
              <PageHeader
                title={event.title}
                backTo="/"
                backLabel="Rodadas"
                description={`${event.type?.title ?? 'Encomenda'} · ${formatEventWindow(event.startsAt, event.endsAt)}`}
                action={
                  <Group gap="sm">
                    <ParticipantsPreview eventId={id} />
                    <EventStatusBadge status={event.status} size="lg" />
                  </Group>
                }
              />

              {!isOpen && (
                <Alert
                  color="gray"
                  variant="light"
                  icon={<IconInfoCircle size={18} />}
                  mb="lg"
                >
                  Esta rodada está {eventStatusMeta(event.status).label.toLowerCase()}. Você
                  pode ver os itens, mas não é possível fazer pedidos.
                </Alert>
              )}

              <Grid gap="lg">
                <Grid.Col span={{ base: 12, md: 7, lg: 8 }}>
                  {event.description && (
                    <Text c="dimmed" mb="md">
                      {event.description}
                    </Text>
                  )}

                  {activeFlavors.length > 0 ? (
                    <Stack gap="sm">
                      {activeFlavors.map((flavor) => (
                        <FlavorRow
                          key={flavor.id}
                          title={flavor.title}
                          price={flavor.price}
                          quantity={quantityOf(flavor.id)}
                          canAdd={canAdd}
                          readOnly={!isOpen}
                          onAdd={() =>
                            cart.addItem(
                              event.id,
                              event.title,
                              {
                                itemId: flavor.id,
                                title: flavor.title,
                                unitPrice: flavor.price,
                              },
                              maxUnits,
                              event.serviceFee,
                            )
                          }
                          onIncrement={() =>
                            cart.addItem(
                              event.id,
                              event.title,
                              {
                                itemId: flavor.id,
                                title: flavor.title,
                                unitPrice: flavor.price,
                              },
                              maxUnits,
                              event.serviceFee,
                            )
                          }
                          onDecrement={() =>
                            cart.setQuantity(event.id, flavor.id, quantityOf(flavor.id) - 1)
                          }
                        />
                      ))}
                    </Stack>
                  ) : (
                    <EmptyState
                      icon={<IconToolsKitchen2 size={28} />}
                      title="Sem itens disponíveis"
                      description="Esta rodada ainda não tem sabores ativos."
                    />
                  )}
                </Grid.Col>

                {isOpen && (
                  <Grid.Col span={{ base: 12, md: 5, lg: 4 }}>
                    <Card
                      withBorder
                      radius="lg"
                      padding="lg"
                      style={{ position: 'sticky', top: 80 }}
                    >
                      <Stack gap="sm">
                        <Text fw={700} fz="lg">
                          Seu pedido
                        </Text>

                        {lines.length === 0 ? (
                          <Text c="dimmed" fz="sm">
                            Adicione itens ao lado para começar.
                          </Text>
                        ) : (
                          <Stack gap={6}>
                            {lines.map((line) => (
                              <Group key={line.itemId} justify="space-between">
                                <Text fz="sm">
                                  <Text span fw={700}>
                                    {line.quantity}×
                                  </Text>{' '}
                                  {line.title}
                                </Text>
                              </Group>
                            ))}
                          </Stack>
                        )}

                        <Divider />

                        <Group justify="space-between">
                          <Text fz="sm" c="dimmed">
                            Itens ({unitCount}/{maxUnits})
                          </Text>
                          <MoneyFromCents fw={700} fz="lg" cents={totalCents} />
                        </Group>
                        <Progress
                          value={(unitCount / maxUnits) * 100}
                          color={canAdd ? 'saboores' : 'red'}
                          size="sm"
                        />
                        {!canAdd && (
                          <Text fz="xs" c="red">
                            Limite de {maxUnits} itens por pedido atingido.
                          </Text>
                        )}

                        <Button
                          component={Link}
                          to="/carrinho"
                          leftSection={<IconShoppingCart size={18} />}
                          disabled={lines.length === 0}
                          fullWidth
                          mt="xs"
                        >
                          Ir para o carrinho
                        </Button>
                      </Stack>
                    </Card>
                  </Grid.Col>
                )}
              </Grid>
            </>
          );
        })()}
    </DataState>
  );
}
