import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import type { MantineColor } from '@mantine/core';

/** Opções de um diálogo de confirmação. */
export interface ConfirmOptions {
  /** Título em destaque do diálogo. */
  title?: string;
  /** Mensagem/descrição da ação. Aceita texto ou JSX (ex.: nome em negrito). */
  message: ReactNode;
  /** Rótulo do botão de confirmação. Padrão: "Confirmar". */
  confirmLabel?: string;
  /** Rótulo do botão de cancelamento. Padrão: "Cancelar". */
  cancelLabel?: string;
  /** Cor do botão de confirmação (ex.: "teal" para ações positivas). */
  confirmColor?: MantineColor;
  /** Ícone exibido em destaque no topo do diálogo. */
  icon?: ReactNode;
  /**
   * Realça o diálogo como ação perigosa/destrutiva: ícone de alerta e botão
   * de confirmação em vermelho. Atalho para exclusões e cancelamentos.
   */
  danger?: boolean;
}

export interface ConfirmContextValue {
  /**
   * Abre o diálogo de confirmação e resolve `true` se o usuário confirmar ou
   * `false` se cancelar (botão, tecla Esc ou clique fora).
   */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

export const ConfirmContext = createContext<ConfirmContextValue | null>(null);

/**
 * Acesso imperativo ao diálogo de confirmação reutilizável.
 *
 * @example
 * const confirm = useConfirm();
 * const ok = await confirm({ title: 'Excluir?', message: '…', danger: true });
 * if (!ok) return;
 */
export function useConfirm(): ConfirmContextValue['confirm'] {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error('useConfirm deve ser usado dentro de <ConfirmProvider>.');
  }
  return ctx.confirm;
}
