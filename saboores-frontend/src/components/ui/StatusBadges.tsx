import { Badge, type BadgeProps } from '@mantine/core';
import {
  eventStatusMeta,
  orderStatusMeta,
  paymentStatusMeta,
} from '../../constants/status';

type StatusBadgeProps = Omit<BadgeProps, 'color' | 'children'> & {
  status: string;
};

export function EventStatusBadge({ status, ...props }: StatusBadgeProps) {
  const meta = eventStatusMeta(status);
  return (
    <Badge color={meta.color} variant="light" radius="sm" {...props}>
      {meta.label}
    </Badge>
  );
}

export function OrderStatusBadge({ status, ...props }: StatusBadgeProps) {
  const meta = orderStatusMeta(status);
  return (
    <Badge color={meta.color} variant="light" radius="sm" {...props}>
      {meta.label}
    </Badge>
  );
}

export function PaymentStatusBadge({ status, ...props }: StatusBadgeProps) {
  const meta = paymentStatusMeta(status);
  return (
    <Badge color={meta.color} variant="outline" radius="sm" {...props}>
      {meta.label}
    </Badge>
  );
}
