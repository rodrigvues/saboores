import { MAX_UNITS_PER_ORDER } from '../constants/app';
import { lineTotalCents, sumCents } from '../utils/money';

/** Uma linha do carrinho (um item + quantidade). */
export interface CartLine {
  itemId: string;
  title: string;
  /** Preço unitário como string da API (ex.: "8"). */
  unitPrice: string;
  quantity: number;
}

/** Carrinho de uma rodada específica. */
export interface EventCart {
  eventId: string;
  eventTitle: string;
  /** Limite de itens desta rodada (vem do evento; fallback p/ carrinhos antigos). */
  maxUnits?: number;
  /** Taxa de serviço da rodada ("8", "8.5") ou null/ausente quando não há taxa. */
  serviceFee?: string | null;
  lines: CartLine[];
}

/** Estado global do carrinho, agrupado por rodada (eventId). */
export type CartState = Record<string, EventCart>;

/** Dados mínimos para adicionar um item ao carrinho. */
export interface CartItemInput {
  itemId: string;
  title: string;
  unitPrice: string;
}

export type CartAction =
  | {
      type: 'ADD_ITEM';
      eventId: string;
      eventTitle: string;
      item: CartItemInput;
      /** Limite da rodada; se omitido, mantém o já salvo ou o fallback. */
      maxUnits?: number;
      /** Taxa de serviço da rodada; se omitida, mantém a já salva. */
      serviceFee?: string | null;
    }
  | { type: 'SET_QUANTITY'; eventId: string; itemId: string; quantity: number }
  | { type: 'REMOVE_ITEM'; eventId: string; itemId: string }
  | { type: 'CLEAR_EVENT'; eventId: string }
  | { type: 'CLEAR_ALL' };

export const initialCartState: CartState = {};

// ── Seletores puros ──────────────────────────────────────────
export function cartUnitCount(lines: CartLine[]): number {
  return lines.reduce((acc, line) => acc + line.quantity, 0);
}

export function cartTotalCents(lines: CartLine[]): number {
  return sumCents(lines.map((line) => lineTotalCents(line.unitPrice, line.quantity)));
}

/** Limite de itens de um carrinho de rodada, com fallback padrão. */
export function cartMaxUnits(cart: EventCart | undefined): number {
  return cart?.maxUnits ?? MAX_UNITS_PER_ORDER;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function removeEvent(state: CartState, eventId: string): CartState {
  const next = { ...state };
  delete next[eventId];
  return next;
}

/**
 * Reducer puro do carrinho. Garante o limite anti-trote (máx.
 * MAX_UNITS_PER_ORDER unidades por rodada) em todas as operações.
 */
export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state[action.eventId];
      const lines = existing ? [...existing.lines] : [];
      // Limite efetivo: o informado agora, senão o já salvo, senão o fallback.
      const maxUnits = action.maxUnits ?? existing?.maxUnits ?? MAX_UNITS_PER_ORDER;
      const serviceFee = action.serviceFee ?? existing?.serviceFee ?? null;

      // Carrinho da rodada já no limite — não adiciona mais.
      if (cartUnitCount(lines) >= maxUnits) return state;

      const index = lines.findIndex((line) => line.itemId === action.item.itemId);
      if (index >= 0) {
        const current = lines[index]!;
        lines[index] = { ...current, quantity: current.quantity + 1 };
      } else {
        lines.push({ ...action.item, quantity: 1 });
      }

      return {
        ...state,
        [action.eventId]: {
          eventId: action.eventId,
          eventTitle: action.eventTitle,
          maxUnits,
          serviceFee,
          lines,
        },
      };
    }

    case 'SET_QUANTITY': {
      const existing = state[action.eventId];
      if (!existing) return state;

      const othersCount = cartUnitCount(
        existing.lines.filter((line) => line.itemId !== action.itemId),
      );
      const allowed = cartMaxUnits(existing) - othersCount;
      const quantity = clamp(Math.trunc(action.quantity), 0, allowed);

      const lines = existing.lines
        .map((line) => (line.itemId === action.itemId ? { ...line, quantity } : line))
        .filter((line) => line.quantity > 0);

      if (lines.length === 0) return removeEvent(state, action.eventId);
      return { ...state, [action.eventId]: { ...existing, lines } };
    }

    case 'REMOVE_ITEM': {
      const existing = state[action.eventId];
      if (!existing) return state;

      const lines = existing.lines.filter((line) => line.itemId !== action.itemId);
      if (lines.length === 0) return removeEvent(state, action.eventId);
      return { ...state, [action.eventId]: { ...existing, lines } };
    }

    case 'CLEAR_EVENT':
      return state[action.eventId] ? removeEvent(state, action.eventId) : state;

    case 'CLEAR_ALL':
      return initialCartState;

    default:
      return state;
  }
}
