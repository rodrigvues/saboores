import { describe, expect, it } from 'vitest';
import {
  cartReducer,
  cartTotalCents,
  cartUnitCount,
  initialCartState,
  type CartItemInput,
  type CartState,
} from './cart-reducer';
import { MAX_UNITS_PER_ORDER } from '../constants/app';

const item = (id: string, price = '8'): CartItemInput => ({
  itemId: id,
  title: `Item ${id}`,
  unitPrice: price,
});

function addN(state: CartState, eventId: string, id: string, times: number): CartState {
  let next = state;
  for (let i = 0; i < times; i += 1) {
    next = cartReducer(next, {
      type: 'ADD_ITEM',
      eventId,
      eventTitle: 'Rodada',
      item: item(id),
    });
  }
  return next;
}

describe('cartReducer', () => {
  it('adiciona itens novos e incrementa existentes', () => {
    let state = addN(initialCartState, 'e1', 'a', 1);
    expect(state.e1.lines).toHaveLength(1);
    expect(state.e1.lines[0].quantity).toBe(1);

    state = addN(state, 'e1', 'a', 1);
    expect(state.e1.lines[0].quantity).toBe(2);
  });

  it('respeita o limite por rodada', () => {
    const state = addN(initialCartState, 'e1', 'a', MAX_UNITS_PER_ORDER + 3);
    expect(cartUnitCount(state.e1.lines)).toBe(MAX_UNITS_PER_ORDER);
  });

  it('respeita o limite específico da rodada e o mantém salvo', () => {
    // Primeiro add informa o limite da rodada (2); os próximos herdam o salvo.
    let state = cartReducer(initialCartState, {
      type: 'ADD_ITEM',
      eventId: 'e1',
      eventTitle: 'Rodada',
      item: item('a'),
      maxUnits: 2,
    });
    state = addN(state, 'e1', 'a', 5); // tenta passar do limite
    expect(cartUnitCount(state.e1.lines)).toBe(2);
    expect(state.e1.maxUnits).toBe(2);
  });

  it('SET_QUANTITY limita ao espaço restante e remove em 0', () => {
    let state = addN(initialCartState, 'e1', 'a', 2);
    state = cartReducer(state, {
      type: 'SET_QUANTITY',
      eventId: 'e1',
      itemId: 'a',
      quantity: 100,
    });
    expect(state.e1.lines[0].quantity).toBe(MAX_UNITS_PER_ORDER);

    state = cartReducer(state, {
      type: 'SET_QUANTITY',
      eventId: 'e1',
      itemId: 'a',
      quantity: 0,
    });
    expect(state.e1).toBeUndefined();
  });

  it('REMOVE_ITEM remove a linha e limpa a rodada quando vazia', () => {
    let state = addN(initialCartState, 'e1', 'a', 1);
    state = addN(state, 'e1', 'b', 1);

    state = cartReducer(state, { type: 'REMOVE_ITEM', eventId: 'e1', itemId: 'a' });
    expect(state.e1.lines).toHaveLength(1);

    state = cartReducer(state, { type: 'REMOVE_ITEM', eventId: 'e1', itemId: 'b' });
    expect(state.e1).toBeUndefined();
  });

  it('mantém rodadas independentes; CLEAR_EVENT e CLEAR_ALL funcionam', () => {
    let state = addN(initialCartState, 'e1', 'a', 1);
    state = addN(state, 'e2', 'a', 1);
    expect(Object.keys(state)).toHaveLength(2);

    state = cartReducer(state, { type: 'CLEAR_EVENT', eventId: 'e1' });
    expect(state.e1).toBeUndefined();
    expect(state.e2).toBeDefined();

    state = cartReducer(state, { type: 'CLEAR_ALL' });
    expect(Object.keys(state)).toHaveLength(0);
  });

  it('calcula o total em centavos', () => {
    const state = addN(initialCartState, 'e1', 'a', 2); // 2 x R$8 = R$16
    expect(cartTotalCents(state.e1.lines)).toBe(1600);
  });
});
