/**
 * Acesso centralizado e tipado às variáveis de ambiente.
 *
 * A API é consumida via mesma origem (`/api`): em dev o Vite faz proxy para o
 * backend; em produção quem reescreve `/api/*` é a hospedagem (ver vercel.json)
 * ou o nginx (ver Dockerfile). Isso mantém o refresh cookie como first-party,
 * sem CORS. `VITE_API_URL` permite sobrepor a base, mas o padrão `/api` cobre
 * dev e prod.
 */

function read(key: keyof ImportMetaEnv, fallback = ''): string {
  const value = import.meta.env[key];
  return value !== undefined && value !== '' ? value : fallback;
}

/**
 * Normaliza o domínio permitido para "@dominio.com" (minúsculo).
 * String vazia = sem restrição de domínio no cadastro.
 */
function readEmailDomain(): string {
  const domain = read('VITE_ALLOWED_EMAIL_DOMAIN').trim().toLowerCase().replace(/^@/, '');
  return domain ? `@${domain}` : '';
}

export const env = {
  apiUrl: read('VITE_API_URL', '/api').replace(/\/+$/, ''),
  /**
   * Espelha o `ALLOWED_EMAIL_DOMAIN` do backend (validação amigável no form).
   * Vazio = qualquer domínio. Quem manda de verdade é sempre o servidor.
   */
  allowedEmailDomain: readEmailDomain(),
  pixKey: read('VITE_PIX_KEY'),
  pixQrUrl: read('VITE_PIX_QR_URL'),
} as const;

export type Env = typeof env;
