import { Button, Card, Divider, Group, Stack, Text } from "@mantine/core";
import { IconX } from "@tabler/icons-react";
import type { UserOrder } from "../../types/api";
import { OrderStatusBadge, PaymentStatusBadge } from "../ui/StatusBadges";
import { Money, MoneyFromCents } from "../ui/Money";
import { formatDateTime } from "../../utils/format";
import { lineTotalCents } from "../../utils/money";
import { Link } from "react-router-dom";
import { IconCreditCard } from "@tabler/icons-react";

interface OrderCardProps {
  order: UserOrder;
  onCancel?: (orderId: string) => void;
  isCancelling?: boolean;
}

export function OrderCard({ order, onCancel, isCancelling }: OrderCardProps) {
  const canCancel = order.status === "PENDING" && order.event.status === "OPEN";

  return (
    <Card withBorder radius="lg" padding="lg">
      <Stack gap="sm">
        <Group justify="space-between" wrap="wrap" gap="xs">
          <Stack gap={2}>
            <Text fw={700} fz="lg">
              {order.event.title}
            </Text>
            <Text fz="xs" c="dimmed">
              Pedido em {formatDateTime(order.createdAt)}
            </Text>
          </Stack>
          <Group gap="xs">
            <OrderStatusBadge status={order.status} />
            {order.status !== "CANCELLED" && (
              <PaymentStatusBadge status={order.paymentStatus} />
            )}
          </Group>
        </Group>

        <Divider />

        <Stack gap={6}>
          {order.items.map((item) => (
            <Group key={item.itemId} justify="space-between" wrap="nowrap">
              <Text fz="sm">
                <Text span fw={700}>
                  {item.quantity}×
                </Text>{" "}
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

        {canCancel && onCancel && (
          <Group grow>
            <Button
              component={Link}
              to="/pedido/sucesso"
              state={{
                order: {
                  id: order.id,
                  status: order.status,
                  paymentStatus: order.paymentStatus,
                  createdAt: order.createdAt,
                  event: {
                    id: order.event.id,
                    title: order.event.title,
                  },
                  items: order.items,
                  serviceFee: order.serviceFee,
                  total: order.total,
                },
              }}
              variant="light"
              leftSection={<IconCreditCard size={16} />}
              color="green"
            >
              Pagamento
            </Button>

            <Button
              variant="light"
              color="red"
              leftSection={<IconX size={16} />}
              onClick={() => onCancel(order.id)}
              loading={isCancelling}
            >
              Cancelar pedido
            </Button>
          </Group>
        )}
      </Stack>
    </Card>
  );
}
