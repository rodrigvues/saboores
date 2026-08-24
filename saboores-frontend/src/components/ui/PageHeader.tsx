import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  backTo?: string;
  backLabel?: string;
}

export function PageHeader({
  title,
  description,
  action,
  backTo,
  backLabel = 'Voltar',
}: PageHeaderProps) {
  return (
    <Stack gap="xs" mb="lg">
      {backTo && (
        <Button
          component={Link}
          to={backTo}
          variant="subtle"
          size="compact-sm"
          color="gray"
          leftSection={<IconArrowLeft size={16} />}
          w="fit-content"
          px={4}
        >
          {backLabel}
        </Button>
      )}
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="md">
        <Stack gap={2}>
          <Title order={2}>{title}</Title>
          {description && (
            <Text c="dimmed" fz="sm">
              {description}
            </Text>
          )}
        </Stack>
        {action}
      </Group>
    </Stack>
  );
}
