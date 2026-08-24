/** Constantes de domínio do MVP. */

export const APP_NAME = 'Saboores';
export const APP_TAGLINE = 'As rodadas de pastel da firma, sem bagunça.';

/**
 * Limite anti-trote padrão por pedido. Agora é configurável por rodada
 * (`Event.maxItemsPerOrder`, default 15 no backend) — este valor é só o
 * fallback para quando a rodada ainda não informou o seu limite.
 */
export const MAX_UNITS_PER_ORDER = 15;
