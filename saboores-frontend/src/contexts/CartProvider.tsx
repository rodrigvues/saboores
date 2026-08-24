import { useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { CartContext, type CartContextValue } from './cart-context';
import {
  cartReducer,
  cartTotalCents,
  cartUnitCount,
  initialCartState,
  type CartState,
} from './cart-reducer';
import { STORAGE_KEYS } from '../constants/storage';
import { readJSON, writeJSON } from '../utils/storage';

function initCartState(): CartState {
  return readJSON<CartState>(STORAGE_KEYS.cart) ?? initialCartState;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [carts, dispatch] = useReducer(cartReducer, undefined, initCartState);

  // Persiste o carrinho a cada mudança.
  useEffect(() => {
    writeJSON(STORAGE_KEYS.cart, carts);
  }, [carts]);

  const value = useMemo<CartContextValue>(
    () => ({
      carts,
      addItem: (eventId, eventTitle, item, maxUnits, serviceFee) =>
        dispatch({ type: 'ADD_ITEM', eventId, eventTitle, item, maxUnits, serviceFee }),
      setQuantity: (eventId, itemId, quantity) =>
        dispatch({ type: 'SET_QUANTITY', eventId, itemId, quantity }),
      removeItem: (eventId, itemId) =>
        dispatch({ type: 'REMOVE_ITEM', eventId, itemId }),
      clearEvent: (eventId) => dispatch({ type: 'CLEAR_EVENT', eventId }),
      clearAll: () => dispatch({ type: 'CLEAR_ALL' }),
      getLines: (eventId) => carts[eventId]?.lines ?? [],
      getUnitCount: (eventId) => cartUnitCount(carts[eventId]?.lines ?? []),
      getTotalCents: (eventId) => cartTotalCents(carts[eventId]?.lines ?? []),
      totalUnits: Object.values(carts).reduce(
        (acc, cart) => acc + cartUnitCount(cart.lines),
        0,
      ),
    }),
    [carts],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
