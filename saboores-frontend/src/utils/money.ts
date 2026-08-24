/**
 * Utilidades de dinheiro.
 *
 * A API expõe valores Decimal como string (ex.: "8", "8.5"). Para evitar
 * imprecisão de ponto flutuante em somas/multiplicações, trabalhamos em
 * centavos (inteiros) internamente e formatamos apenas na exibição.
 */

/** Converte um valor da API ("8", "8.5", 8) para centavos inteiros. */
export function parseMoneyToCents(value: string | number): number {
  const n = typeof value === 'number' ? value : Number.parseFloat(value);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100);
}

/** Formata centavos como moeda BRL (ex.: 850 -> "R$ 8,50"). */
export function formatCentsToBRL(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100);
}

/** Atalho: formata um valor da API diretamente em BRL. */
export function formatMoney(value: string | number): string {
  return formatCentsToBRL(parseMoneyToCents(value));
}

/** Total de uma linha (preço unitário x quantidade), em centavos. */
export function lineTotalCents(unitPrice: string | number, quantity: number): number {
  return parseMoneyToCents(unitPrice) * quantity;
}

/** Soma uma lista de valores em centavos. */
export function sumCents(values: number[]): number {
  return values.reduce((acc, n) => acc + n, 0);
}
