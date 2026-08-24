import { Button, Stack } from '@mantine/core';
import { IconShoppingCart } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { CartRoundGroup } from '../components/cart/CartRoundGroup';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { useCart } from '../contexts/cart-context';

export function CartPage() {
  const { carts } = useCart();
  const groups = Object.values(carts);

  return (
    <>
      <PageHeader
        title="Carrinho"
        description="Seus itens estão agrupados por rodada. Cada rodada vira um pedido."
      />

      {groups.length > 0 ? (
        <Stack gap="lg">
          {groups.map((cart) => (
            <CartRoundGroup key={cart.eventId} cart={cart} />
          ))}
        </Stack>
      ) : (
        <EmptyState
          icon={<IconShoppingCart size={30} />}
          color="saboores"
          title="Seu carrinho está vazio"
          description="Escolha uma rodada e adicione alguns sabores."
          action={
            <Button component={Link} to="/">
              Ver rodadas
            </Button>
          }
        />
      )}
    </>
  );
}
