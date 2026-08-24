import { describe, expect, it } from 'vitest';
import {
  formatCentsToBRL,
  formatMoney,
  lineTotalCents,
  parseMoneyToCents,
  sumCents,
} from './money';

// Intl usa espaços não separáveis (NBSP/NNBSP) na moeda; normalizamos p/ ASCII.
const normalize = (value: string) => value.replace(/\s/g, ' ');

describe('parseMoneyToCents', () => {
  it('converte strings inteiras e decimais em centavos', () => {
    expect(parseMoneyToCents('8')).toBe(800);
    expect(parseMoneyToCents('8.5')).toBe(850);
    expect(parseMoneyToCents('8.50')).toBe(850);
    expect(parseMoneyToCents('0')).toBe(0);
  });

  it('aceita números', () => {
    expect(parseMoneyToCents(12.34)).toBe(1234);
  });

  it('retorna 0 para valores inválidos', () => {
    expect(parseMoneyToCents('')).toBe(0);
    expect(parseMoneyToCents('abc')).toBe(0);
  });
});

describe('lineTotalCents / sumCents', () => {
  it('multiplica preço unitário pela quantidade em centavos', () => {
    expect(lineTotalCents('8', 3)).toBe(2400);
    expect(lineTotalCents('8.5', 2)).toBe(1700);
  });

  it('soma valores em centavos', () => {
    expect(sumCents([800, 850, 100])).toBe(1750);
    expect(sumCents([])).toBe(0);
  });
});

describe('formatação BRL', () => {
  it('formata centavos como moeda brasileira', () => {
    expect(normalize(formatCentsToBRL(850))).toBe('R$ 8,50');
    expect(normalize(formatCentsToBRL(2400))).toBe('R$ 24,00');
  });

  it('formata valores da API diretamente', () => {
    expect(normalize(formatMoney('16'))).toBe('R$ 16,00');
  });
});
