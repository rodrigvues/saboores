import { createContext, useContext } from 'react';
import type { CartItemInput, CartLine, CartState } from './cart-reducer';

export interface CartContextValue {
  carts: CartState;
  addItem: (
    eventId: string,
    eventTitle: string,
    item: CartItemInput,
    maxUnits?: number,
    serviceFee?: string | null,
  ) => void;
  setQuantity: (eventId: string, itemId: string, quantity: number) => void;
  removeItem: (eventId: string, itemId: string) => void;
  clearEvent: (eventId: string) => void;
  clearAll: () => void;
  getLines: (eventId: string) => CartLine[];
  getUnitCount: (eventId: string) => number;
  getTotalCents: (eventId: string) => number;
  /** Total de unidades somando todas as rodadas (para o badge do header). */
  totalUnits: number;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart deve ser usado dentro de <CartProvider>.');
  }
  return ctx;
}
