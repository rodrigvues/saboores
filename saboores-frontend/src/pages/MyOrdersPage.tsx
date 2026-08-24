import { Alert, Button, Stack } from '@mantine/core';
import { IconAlertCircle, IconReceipt2 } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { OrderCard } from '../components/orders/OrderCard';
import { DataState } from '../components/ui/DataState';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { useSession } from '../contexts/session-context';
import { useConfirm } from '../contexts/confirm-context';
import { useCancelOrder, useUserOrders } from '../hooks';

export function MyOrdersPage() {
  const { user } = useSession();
  const { data, isLoading, isError, error, refetch } = useUserOrders();
  const cancelOrder = useCancelOrder();
  const confirm = useConfirm();

  const handleCancel = async (orderId: string) => {
    if (!user) return;
    const order = data?.find((o) => o.id === orderId);
    const ok = await confirm({
      title: 'Cancelar pedido?',
      message: (
        <>
          O pedido{order ? <> de <b>{order.event.title}</b></> : null} será
          cancelado. Esta ação não pode ser desfeita.
        </>
      ),
      confirmLabel: 'Sim, cancelar',
      cancelLabel: 'Voltar',
      danger: true,
    });
    if (!ok) return;
    cancelOrder.mutate({ orderId });
  };

  return (
    <>
      <PageHeader
        title="Meus pedidos"
        description="Acompanhe o status e cancele pedidos elegíveis."
      />

      {cancelOrder.isError && (
        <Alert
          color="red"
          variant="light"
          icon={<IconAlertCircle size={18} />}
          mb="md"
          withCloseButton
          onClose={() => cancelOrder.reset()}
        >
          {cancelOrder.error instanceof Error
            ? cancelOrder.error.message
            : 'Não foi possível cancelar o pedido.'}
        </Alert>
      )}

      <DataState isLoading={isLoading} isError={isError} error={error} onRetry={refetch}>
        {data && data.length > 0 ? (
          <Stack gap="lg">
            {data.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onCancel={handleCancel}
                isCancelling={
                  cancelOrder.isPending &&
                  cancelOrder.variables?.orderId === order.id
                }
              />
            ))}
          </Stack>
        ) : (
          <EmptyState
            icon={<IconReceipt2 size={30} />}
            color="saboores"
            title="Você ainda não fez pedidos"
            description="Quando você finalizar um pedido, ele aparece aqui — inclusive os de rodadas encerradas."
            action={
              <Button component={Link} to="/">
                Ver rodadas
              </Button>
            }
          />
        )}
      </DataState>
    </>
  );
}
