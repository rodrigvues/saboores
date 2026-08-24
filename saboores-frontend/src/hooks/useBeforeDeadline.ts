import { useEffect, useState } from 'react';

/** Teto do delay de `setTimeout` (int de 32 bits) — ~24,8 dias. */
const MAX_TIMEOUT = 2_147_483_647;

/**
 * `true` enquanto o instante atual for anterior a `deadline` (ISO 8601).
 *
 * Existe para não chamar `Date.now()` durante o render: além de quebrar a
 * pureza do componente, o valor só mudaria quando algo *outro* provocasse um
 * re-render — na prática o botão "editar" ficava visível depois da janela de
 * edição já ter expirado.
 *
 * A comparação usa um instante guardado em estado, atualizado por um timer
 * agendado para o momento exato do vencimento. Sem polling: um único
 * `setTimeout` por prazo.
 */
export function useBeforeDeadline(deadline: string | null | undefined): boolean {
  const target = deadline ? new Date(deadline).getTime() : Number.NaN;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (Number.isNaN(target)) return;

    const remaining = target - Date.now();
    // Já venceu: nada a agendar — `now` já é maior que `target`.
    if (remaining <= 0) return;

    const timer = setTimeout(() => setNow(Date.now()), Math.min(remaining, MAX_TIMEOUT));
    return () => clearTimeout(timer);
  }, [target]);

  return !Number.isNaN(target) && target > now;
}
