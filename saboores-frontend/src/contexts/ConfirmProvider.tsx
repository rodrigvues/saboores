import { useCallback, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ConfirmContext } from './confirm-context';
import type { ConfirmContextValue, ConfirmOptions } from './confirm-context';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

interface DialogState {
  options: ConfirmOptions;
  opened: boolean;
}

/**
 * Disponibiliza o diálogo de confirmação reutilizável via `useConfirm()`.
 *
 * Mantém um único `<ConfirmDialog>` montado e resolve a Promise retornada por
 * `confirm()` conforme o usuário confirma ou cancela a ação.
 */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const resolverRef = useRef<((result: boolean) => void) | null>(null);

  const settle = useCallback((result: boolean) => {
    resolverRef.current?.(result);
    resolverRef.current = null;
    // Apenas fecha; mantém o conteúdo durante a animação de saída do modal.
    setDialog((prev) => (prev ? { ...prev, opened: false } : prev));
  }, []);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        // Resolve como cancelado qualquer diálogo pendente antes de abrir o novo.
        resolverRef.current?.(false);
        resolverRef.current = resolve;
        setDialog({ options, opened: true });
      }),
    [],
  );

  const value = useMemo<ConfirmContextValue>(() => ({ confirm }), [confirm]);

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      <ConfirmDialog
        opened={dialog?.opened ?? false}
        options={dialog?.options ?? null}
        onConfirm={() => settle(true)}
        onCancel={() => settle(false)}
      />
    </ConfirmContext.Provider>
  );
}
