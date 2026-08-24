/**
 * Helpers puros de e-mail usados nos formulários de auth. Sem dependência de
 * env/React de propósito: são funções fáceis de testar isoladamente.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

/**
 * Checa a restrição opcional de domínio do cadastro. `domain` vem do env já
 * normalizado ("@empresa.com"); vazio significa "qualquer domínio serve".
 */
export function isAllowedEmailDomain(email: string, domain: string): boolean {
  if (!domain) return true;
  return normalizeEmail(email).endsWith(domain);
}

/** Placeholder do campo de e-mail, coerente com a restrição configurada. */
export function emailPlaceholder(domain: string): string {
  return domain ? `voce${domain}` : 'voce@example.com';
}
