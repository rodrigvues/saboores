import {
  Alert,
  Button,
  Card,
  Center,
  Divider,
  Group,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconReceipt2,
} from '@tabler/icons-react';
import { Link, useLocation } from 'react-router-dom';
import { PixPanel } from '../components/events/PixPanel';
import { EmptyState } from '../components/ui/EmptyState';
import { Money, MoneyFromCents } from '../components/ui/Money';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from '../components/ui/StatusBadges';
import { env } from '../config/env';
import { useEvent } from '../hooks';
import type { CreateOrderResponse } from '../types/api';
import { lineTotalCents } from '../utils/money';

interface SuccessState {
  order?: CreateOrderResponse;
}

export function OrderSuccessPage() {
  const location = useLocation();
  const order = (location.state as SuccessState | null)?.order;
  // PIX da rodada (cadastrado na criação). Fallback: env (rodadas antigas).
  const event = useEvent(order?.event.id);

  if (!order) {
    return (
      <EmptyState
        icon={<IconReceipt2 size={30} />}
        title="Nada para mostrar aqui"
        description="Este endereço mostra a confirmação logo após finalizar um pedido."
        action={
          <Button component={Link} to="/pedidos">
            Ver meus pedidos
          </Button>
        }
      />
    );
  }

  const pixKey = event.data?.pixKey || env.pixKey || null;
  const pixQrUrl = event.data?.pixQrUrl || env.pixQrUrl || null;

  return (
    <Center>
      <Stack maw={560} w="100%" gap="lg">
        <Stack align="center" gap={4}>
          <ThemeIcon color="teal" variant="light" radius="xl" size={64}>
            <IconCircleCheck size={38} />
          </ThemeIcon>
          <Text fw={800} fz={26} ta="center">
            Pedido enviado!
          </Text>
          <Text c="dimmed" ta="center">
            {order.event.title}
          </Text>
        </Stack>

        <Card withBorder radius="lg" padding="lg">
          <Stack gap="sm">
            <Group justify="space-between">
              <Text fw={700}>Resumo</Text>
              <Group gap="xs">
                <OrderStatusBadge status={order.status} />
                <PaymentStatusBadge status={order.paymentStatus} />
              </Group>
            </Group>
            <Divider />
            <Stack gap={6}>
              {order.items.map((item) => (
                <Group key={item.itemId} justify="space-between" wrap="nowrap">
                  <Text fz="sm">
                    <Text span fw={700}>
                      {item.quantity}×
                    </Text>{' '}
                    {item.title}
                  </Text>
                  <MoneyFromCents
                    fz="sm"
                    c="dimmed"
                    cents={lineTotalCents(item.unitPrice, item.quantity)}
                  />
                </Group>
              ))}
              {order.serviceFee && (
                <Group justify="space-between" wrap="nowrap">
                  <Text fz="sm">Taxa de serviço</Text>
                  <Money fz="sm" c="dimmed" value={order.serviceFee} />
                </Group>
              )}
            </Stack>
            <Divider />
            <Group justify="space-between">
              <Text fw={600}>Total</Text>
              <Money fw={700} fz="lg" value={order.total} />
            </Group>
          </Stack>
        </Card>

        <Card withBorder radius="lg" padding="lg">
          <Stack gap="md">
            <PixPanel pixKey={pixKey} pixQrUrl={pixQrUrl} />

            <Alert
              color="yellow"
              variant="light"
              icon={<IconAlertTriangle size={18} />}
              w="100%"
            >
              Faça o pagamento até o fim da rodada para o pedido ser validado. O admin
              confirma o pagamento manualmente.
            </Alert>
          </Stack>
        </Card>

        <Group grow>
          <Button component={Link} to="/pedidos" variant="light">
            Meus pedidos
          </Button>
          <Button component={Link} to="/">
            Voltar às rodadas
          </Button>
        </Group>
      </Stack>
    </Center>
  );
}
