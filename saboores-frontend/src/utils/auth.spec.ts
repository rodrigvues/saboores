import { describe, expect, it } from 'vitest';
import {
  emailPlaceholder,
  isAllowedEmailDomain,
  isValidEmail,
  normalizeEmail,
} from './auth';

describe('normalizeEmail', () => {
  it('remove espaços e normaliza para minúsculas', () => {
    expect(normalizeEmail('  Ana@Example.COM ')).toBe('ana@example.com');
  });
});

describe('isValidEmail', () => {
  it('aceita e-mails bem formados', () => {
    expect(isValidEmail('ana@example.com')).toBe(true);
  });

  it('rejeita e-mails inválidos', () => {
    expect(isValidEmail('ana')).toBe(false);
    expect(isValidEmail('ana@example')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });
});

describe('isAllowedEmailDomain', () => {
  it('libera qualquer domínio quando a restrição está vazia', () => {
    expect(isAllowedEmailDomain('ana@qualquer.com', '')).toBe(true);
  });

  it('aceita o domínio configurado, ignorando caixa e espaços', () => {
    expect(isAllowedEmailDomain('  Ana@Example.COM ', '@example.com')).toBe(true);
  });

  it('rejeita domínio diferente do configurado', () => {
    expect(isAllowedEmailDomain('ana@outro.com', '@example.com')).toBe(false);
  });
});

describe('emailPlaceholder', () => {
  it('usa o domínio configurado quando existe', () => {
    expect(emailPlaceholder('@example.com')).toBe('voce@example.com');
  });

  it('cai num exemplo genérico sem restrição', () => {
    expect(emailPlaceholder('')).toBe('voce@example.com');
  });
});
