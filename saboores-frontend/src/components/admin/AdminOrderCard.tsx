import {
  Avatar,
  Button,
  Card,
  Divider,
  Group,
  Stack,
  Text,
} from '@mantine/core';
import { IconCheck, IconTruckDelivery } from '@tabler/icons-react';
import type { AdminOrder } from '../../types/api';
import { Money, MoneyFromCents } from '../ui/Money';
import { OrderStatusBadge, PaymentStatusBadge } from '../ui/StatusBadges';
import { formatDateTime, initials } from '../../utils/format';
import { lineTotalCents } from '../../utils/money';

interface AdminOrderCardProps {
  order: AdminOrder;
  onConfirm: (orderId: string) => void;
  onDeliver: (orderId: string) => void;
  isConfirming?: boolean;
  isDelivering?: boolean;
}

export function AdminOrderCard({
  order,
  onConfirm,
  onDeliver,
  isConfirming,
  isDelivering,
}: AdminOrderCardProps) {
  const isFinal = order.status === 'CANCELLED' || order.status === 'EXPIRED';
  const canConfirm = order.paymentStatus !== 'PAID' && !isFinal;
  // Entrega só aparece depois do pagamento confirmado (status CONFIRMED).
  const canDeliver = order.status === 'CONFIRMED';

  return (
    <Card withBorder radius="lg" padding="lg">
      <Stack gap="sm">
        <Group justify="space-between" wrap="wrap" gap="xs">
          <Group gap="sm" wrap="nowrap">
            <Avatar color="saboores" radius="xl">
              {initials(order.user.fullName)}
            </Avatar>
            <div style={{ minWidth: 0 }}>
              <Text fw={600} truncate>
                {order.user.fullName}
              </Text>
              <Text fz="xs" c="dimmed" truncate>
                {order.user.email}
              </Text>
            </div>
          </Group>
          <Group gap="xs">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </Group>
        </Group>

        <Divider />

        <Stack gap={4}>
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

        <Group justify="space-between" align="center">
          <Text fz="xs" c="dimmed">
            {formatDateTime(order.createdAt)}
          </Text>
          <Money fw={700} fz="lg" value={order.total} />
        </Group>

        {canConfirm && (
          <Button
            color="teal"
            variant="light"
            leftSection={<IconCheck size={16} />}
            loading={isConfirming}
            onClick={() => onConfirm(order.id)}
          >
            Confirmar pagamento
          </Button>
        )}

        {canDeliver && (
          <Button
            color="blue"
            variant="light"
            leftSection={<IconTruckDelivery size={16} />}
            loading={isDelivering}
            onClick={() => onDeliver(order.id)}
          >
            Confirmar entrega
          </Button>
        )}
      </Stack>
    </Card>
  );
}
