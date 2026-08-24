import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  FEATURE_HINTS,
  FeatureHintsContext,
  type FeatureHintId,
  type FeatureHintsValue,
} from './feature-hints-context';
import { useSession } from './session-context';
import { STORAGE_KEYS } from '../constants/storage';
import { readJSON, writeJSON } from '../utils/storage';

type SeenMap = Partial<Record<FeatureHintId, boolean>>;

/** Respiro antes de revelar cada dica — evita "pular na cara" e espaça a fila. */
const REVEAL_DELAY_MS = 1100;

/**
 * Coordena as dicas de novidade: mostra no máximo UMA por vez, na ordem de
 * `FEATURE_HINTS`, e só para quem ainda não dispensou (persistido em
 * localStorage). A fila "anda" sozinha conforme cada dica é dispensada.
 */
export function FeatureHintsProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useSession();
  const [seen, setSeen] = useState<SeenMap>(
    () => readJSON<SeenMap>(STORAGE_KEYS.featureHints) ?? {},
  );
  const [armedId, setArmedId] = useState<FeatureHintId | null>(null);

  // Próxima dica ainda não vista (só com usuário logado).
  const nextId = isAuthenticated
    ? (FEATURE_HINTS.find((id) => !seen[id]) ?? null)
    : null;

  // Revela a próxima após um respiro (re-arma a cada troca de dica).
  useEffect(() => {
    if (!nextId) return;
    const timer = window.setTimeout(() => setArmedId(nextId), REVEAL_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [nextId]);

  const dismiss = useCallback((id: FeatureHintId) => {
    setSeen((prev) => {
      if (prev[id]) return prev;
      const next = { ...prev, [id]: true };
      writeJSON(STORAGE_KEYS.featureHints, next);
      return next;
    });
  }, []);

  // Ativa só quando a dica já foi "armada" (passou o respiro) E ainda é a da vez
  // — o segundo check esconde na hora a que acabou de ser dispensada.
  const value = useMemo<FeatureHintsValue>(
    () => ({ isActive: (id) => id === armedId && id === nextId, dismiss }),
    [armedId, nextId, dismiss],
  );

  return (
    <FeatureHintsContext.Provider value={value}>
      {children}
    </FeatureHintsContext.Provider>
  );
}
