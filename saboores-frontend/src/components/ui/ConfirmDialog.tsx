import { Button, Group, Modal, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconAlertTriangle } from '@tabler/icons-react';
import type { ConfirmOptions } from '../../contexts/confirm-context';

export interface ConfirmDialogProps {
  opened: boolean;
  options: ConfirmOptions | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  opened,
  options,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const danger = options?.danger ?? false;
  const confirmColor = options?.confirmColor ?? (danger ? 'red' : 'saboores');
  // Cor do destaque (ícone): vermelho em ações perigosas, senão acompanha o botão.
  const accent = danger ? 'red' : confirmColor;
  const icon = options?.icon ?? (danger ? <IconAlertTriangle size={26} /> : null);

  return (
    <Modal
      opened={opened}
      onClose={onCancel}
      centered
      radius="lg"
      size="sm"
      withCloseButton={false}
    >
      <Stack gap="md" align="center" ta="center" px="xs" pb="xs">
        {icon && (
          <ThemeIcon size={54} radius="xl" variant="light" color={accent}>
            {icon}
          </ThemeIcon>
        )}

        {options?.title && (
          <Text fw={700} fz="lg">
            {options.title}
          </Text>
        )}

        {options?.message && (
          <Text c="dimmed" fz="sm">
            {options.message}
          </Text>
        )}

        <Group grow w="100%" mt="xs" wrap="nowrap">
          <Button variant="default" onClick={onCancel}>
            {options?.cancelLabel ?? 'Cancelar'}
          </Button>
          <Button color={confirmColor} onClick={onConfirm}>
            {options?.confirmLabel ?? 'Confirmar'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
