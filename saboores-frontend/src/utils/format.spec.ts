import { describe, expect, it } from 'vitest';
import { formatDateTime, formatEventWindow, initials } from './format';

describe('initials', () => {
  it('gera iniciais a partir do nome completo', () => {
    expect(initials('Vitor Rodrigues')).toBe('VR');
    expect(initials('Maria da Silva')).toBe('MS');
  });

  it('lida com nome único e vazio', () => {
    expect(initials('Ana')).toBe('AN');
    expect(initials('')).toBe('?');
  });
});

describe('datas inválidas', () => {
  it('retorna travessão', () => {
    expect(formatDateTime('not-a-date')).toBe('—');
    expect(formatEventWindow('x', 'y')).toBe('—');
  });
});

describe('formatEventWindow', () => {
  // Usamos horários locais (sem "Z") para o teste ser estável em qualquer fuso.
  it('compacta quando início e fim são no mesmo dia', () => {
    const out = formatEventWindow('2026-06-17T08:00:00', '2026-06-17T16:00:00');
    expect(out).toContain('–');
    expect(out).not.toContain('→');
  });

  it('mostra ambos quando os dias diferem', () => {
    const out = formatEventWindow('2026-06-17T08:00:00', '2026-06-18T16:00:00');
    expect(out).toContain('→');
  });
});
