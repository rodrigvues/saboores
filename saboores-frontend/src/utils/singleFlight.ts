/**
 * Garante que chamadas concorrentes compartilhem UMA única execução de `fn`
 * enquanto ela está pendente. Usado no refresh para evitar várias chamadas
 * simultâneas a /auth/refresh (que disparariam a detecção de reuso no backend).
 */
export function createSingleFlight<T>(fn: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | null = null;
  return () => {
    if (!pending) {
      pending = fn().finally(() => {
        pending = null;
      });
    }
    return pending;
  };
}
