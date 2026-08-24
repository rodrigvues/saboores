import { createContext, useContext } from 'react';

/**
 * Ids das dicas de novidade ("coachmarks"), na ordem em que aparecem — uma de
 * cada vez. Para anunciar algo novo no futuro, adicione um id ao fim e use o
 * componente <FeatureHint> no elemento-alvo.
 */
export const FEATURE_HINTS = ['ranking-v1', 'profile-v1'] as const;
export type FeatureHintId = (typeof FEATURE_HINTS)[number];

export interface FeatureHintsValue {
  /** É esta a dica que deve aparecer agora? (no máx. uma por vez) */
  isActive: (id: FeatureHintId) => boolean;
  /** Marca a dica como vista — não volta a aparecer (persistido). */
  dismiss: (id: FeatureHintId) => void;
}

export const FeatureHintsContext = createContext<FeatureHintsValue | null>(null);

export function useFeatureHints(): FeatureHintsValue {
  const ctx = useContext(FeatureHintsContext);
  if (!ctx) {
    throw new Error('useFeatureHints deve ser usado dentro de <FeatureHintsProvider>.');
  }
  return ctx;
}
