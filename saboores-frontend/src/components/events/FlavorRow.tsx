import { ActionIcon, Box, Button, Group, Paper, Text } from '@mantine/core';
import { IconMinus, IconPlus } from '@tabler/icons-react';
import { Money, MoneyFromCents } from '../ui/Money';
import { lineTotalCents } from '../../utils/money';

interface FlavorRowProps {
  title: string;
  price: string;
  quantity: number;
  /** Ainda é possível adicionar (limite por rodada não atingido)? */
  canAdd: boolean;
  /** Rodada não aberta — apenas leitura. */
  readOnly?: boolean;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
}

export function FlavorRow({
  title,
  price,
  quantity,
  canAdd,
  readOnly,
  onAdd,
  onIncrement,
  onDecrement,
}: FlavorRowProps) {
  return (
    <Paper withBorder radius="md" p="md">
      <Group justify="space-between" wrap="nowrap" gap="sm">
        <Box style={{ minWidth: 0 }}>
          <Text fw={600} truncate>
            {title}
          </Text>
          <Money fz="sm" c="dimmed" value={price} />
        </Box>

        {readOnly ? (
          <Money fz="sm" c="dimmed" fw={600} value={price} />
        ) : quantity === 0 ? (
          <Button
            variant="light"
            leftSection={<IconPlus size={16} />}
            onClick={onAdd}
            disabled={!canAdd}
          >
            Adicionar
          </Button>
        ) : (
          <Group gap="md" wrap="nowrap">
            <MoneyFromCents
              fz="sm"
              c="dimmed"
              cents={lineTotalCents(price, quantity)}
            />
            <Group gap={6} wrap="nowrap">
              <ActionIcon
                variant="default"
                size="lg"
                onClick={onDecrement}
                aria-label={`Diminuir ${title}`}
              >
                <IconMinus size={16} />
              </ActionIcon>
              <Text w={28} ta="center" fw={700}>
                {quantity}
              </Text>
              <ActionIcon
                variant="default"
                size="lg"
                onClick={onIncrement}
                disabled={!canAdd}
                aria-label={`Aumentar ${title}`}
              >
                <IconPlus size={16} />
              </ActionIcon>
            </Group>
          </Group>
        )}
      </Group>
    </Paper>
  );
}
