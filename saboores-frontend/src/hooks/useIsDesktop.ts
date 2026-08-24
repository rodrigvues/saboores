import { useMediaQuery } from '@mantine/hooks';

/**
 * `true` em telas ≥ sm (768px). Espelha o breakpoint do nav (top no desktop,
 * bottom bar no mobile) — usado para ativar coachmarks só onde o alvo aparece.
 * Default `true` (desktop-first) enquanto a media query não resolve.
 */
export function useIsDesktop(): boolean {
  return useMediaQuery('(min-width: 48em)') ?? true;
}
