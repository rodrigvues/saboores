import {
  Center,
  Stack,
  Text,
  ThemeIcon,
  type MantineColor,
} from '@mantine/core';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  color?: MantineColor;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  color = 'gray',
}: EmptyStateProps) {
  return (
    <Center mih={240} px="md">
      <Stack align="center" gap="sm" maw={440} ta="center">
        {icon && (
          <ThemeIcon size={60} radius="xl" variant="light" color={color}>
            {icon}
          </ThemeIcon>
        )}
        <Text fw={600} fz="lg">
          {title}
        </Text>
        {description && (
          <Text c="dimmed" fz="sm">
            {description}
          </Text>
        )}
        {action}
      </Stack>
    </Center>
  );
}
