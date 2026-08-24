import {
  ActionIcon,
  Alert,
  Anchor,
  Button,
  Card,
  Divider,
  Group,
  Stack,
  Text,
} from '@mantine/core';
import {
  IconAlertCircle,
  IconMinus,
  IconPlus,
  IconTrash,
} from '@tabler/icons-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/cart-context';
import {
  cartMaxUnits,
  cartTotalCents,
  cartUnitCount,
  type EventCart,
} from '../../contexts/cart-reducer';
import { useSession } from '../../contexts/session-context';
import { useConfirm } from '../../contexts/confirm-context';
import { useCreateOrder } from '../../hooks';
import { MoneyFromCents } from '../ui/Money';
import { lineTotalCents, parseMoneyToCents } from '../../utils/money';

interface CartRoundGroupProps {
  cart: EventCart;
}

export function CartRoundGroup({ cart }: CartRoundGroupProps) {
  const { user } = useSession();
  const { addItem, setQuantity, removeItem, clearEvent } = useCart();
  const createOrder = useCreateOrder();
  const confirm = useConfirm();
  const navigate = useNavigate();

  const handleClear = async () => {
    const ok = await confirm({
      title: 'Esvaziar carrinho?',
      message: (
        <>
          Todos os itens de <b>{cart.eventTitle}</b> serão removidos do carrinho.
        </>
      ),
      confirmLabel: 'Esvaziar',
      cancelLabel: 'Manter itens',
      danger: true,
    });
    if (ok) clearEvent(cart.eventId);
  };

  const unitCount = cartUnitCount(cart.lines);
  const itemsCents = cartTotalCents(cart.lines);
  // Taxa de serviço da rodada — exibida separada para o total ser transparente.
  const feeCents = cart.serviceFee ? parseMoneyToCents(cart.serviceFee) : 0;
  const totalCents = itemsCents + feeCents;
  const maxUnits = cartMaxUnits(cart);
  const canAdd = unitCount < maxUnits;

  const handleFinalize = async () => {
    if (!user) return;
    try {
      const order = await createOrder.mutateAsync({
        eventId: cart.eventId,
        items: cart.lines.map((line) => ({
          itemId: line.itemId,
          quantity: line.quantity,
        })),
      });
      clearEvent(cart.eventId);
      navigate('/pedido/sucesso', { state: { order } });
    } catch {
      // Erro exibido pelo Alert abaixo (createOrder.isError).
    }
  };

  return (
    <Card withBorder radius="lg" padding="lg">
      <Stack gap="sm">
        <Group justify="space-between" wrap="wrap" gap="xs">
          <Anchor component={Link} to={`/rodadas/${cart.eventId}`} fw={700} fz="lg">
            {cart.eventTitle}
          </Anchor>
          <Button
            variant="subtle"
            color="gray"
            size="compact-xs"
            onClick={handleClear}
          >
            Esvaziar
          </Button>
        </Group>

        <Divider />

        <Stack gap="xs">
          {cart.lines.map((line) => (
            <Group key={line.itemId} justify="space-between" wrap="nowrap" gap="sm">
              <div style={{ minWidth: 0 }}>
                <Text fw={600} truncate>
                  {line.title}
                </Text>
                <MoneyFromCents
                  fz="sm"
                  c="dimmed"
                  cents={lineTotalCents(line.unitPrice, line.quantity)}
                />
              </div>

              <Group gap={6} wrap="nowrap">
                <ActionIcon
                  variant="default"
                  onClick={() => setQuantity(cart.eventId, line.itemId, line.quantity - 1)}
                  aria-label={`Diminuir ${line.title}`}
                >
                  <IconMinus size={15} />
                </ActionIcon>
                <Text w={26} ta="center" fw={700}>
                  {line.quantity}
                </Text>
                <ActionIcon
                  variant="default"
                  disabled={!canAdd}
                  onClick={() =>
                    addItem(cart.eventId, cart.eventTitle, {
                      itemId: line.itemId,
                      title: line.title,
                      unitPrice: line.unitPrice,
                    })
                  }
                  aria-label={`Aumentar ${line.title}`}
                >
                  <IconPlus size={15} />
                </ActionIcon>
                <ActionIcon
                  variant="subtle"
                  color="red"
                  onClick={() => removeItem(cart.eventId, line.itemId)}
                  aria-label={`Remover ${line.title}`}
                >
                  <IconTrash size={15} />
                </ActionIcon>
              </Group>
            </Group>
          ))}
        </Stack>

        <Divider />

        {feeCents > 0 ? (
          <Stack gap={4}>
            <Group justify="space-between">
              <Text fz="sm" c="dimmed">
                Subtotal · {unitCount} {unitCount === 1 ? 'item' : 'itens'} (máx.{' '}
                {maxUnits})
              </Text>
              <MoneyFromCents fz="sm" cents={itemsCents} />
            </Group>
            <Group justify="space-between">
              <Text fz="sm" c="dimmed">
                Taxa de serviço
              </Text>
              <MoneyFromCents fz="sm" cents={feeCents} />
            </Group>
            <Group justify="space-between">
              <Text fw={600}>Total</Text>
              <MoneyFromCents fw={700} fz="lg" cents={totalCents} />
            </Group>
          </Stack>
        ) : (
          <Group justify="space-between">
            <Text fz="sm" c="dimmed">
              {unitCount} {unitCount === 1 ? 'item' : 'itens'} (máx. {maxUnits})
            </Text>
            <MoneyFromCents fw={700} fz="lg" cents={totalCents} />
          </Group>
        )}

        {createOrder.isError && (
          <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
            {createOrder.error instanceof Error
              ? createOrder.error.message
              : 'Não foi possível finalizar o pedido.'}
          </Alert>
        )}

        <Button
          onClick={handleFinalize}
          loading={createOrder.isPending}
          disabled={cart.lines.length === 0}
          fullWidth
        >
          Finalizar pedido
        </Button>
      </Stack>
    </Card>
  );
}
