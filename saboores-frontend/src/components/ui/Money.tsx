import { Text, type TextProps } from '@mantine/core';
import { formatCentsToBRL, formatMoney } from '../../utils/money';

interface MoneyProps extends TextProps {
  /** Valor da API ("8", "8.5") ou número. */
  value: string | number;
}

/** Exibe um valor monetário formatado em BRL. */
export function Money({ value, ...props }: MoneyProps) {
  return (
    <Text component="span" {...props}>
      {formatMoney(value)}
    </Text>
  );
}

interface MoneyFromCentsProps extends TextProps {
  cents: number;
}

/** Exibe um valor já em centavos, formatado em BRL. */
export function MoneyFromCents({ cents, ...props }: MoneyFromCentsProps) {
  return (
    <Text component="span" {...props}>
      {formatCentsToBRL(cents)}
    </Text>
  );
}
