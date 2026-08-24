import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getSalutation,
  greetingToText,
  pickGreeting,
  pickSubtitle,
} from './greeting';

function at(hour: number): Date {
  const date = new Date('2026-06-18T00:00:00');
  date.setHours(hour, 0, 0, 0);
  return date;
}

describe('getSalutation', () => {
  it('retorna "Bom dia" de manhã (05h–11h)', () => {
    expect(getSalutation(at(5))).toBe('Bom dia');
    expect(getSalutation(at(11))).toBe('Bom dia');
  });

  it('retorna "Boa tarde" à tarde (12h–17h)', () => {
    expect(getSalutation(at(12))).toBe('Boa tarde');
    expect(getSalutation(at(17))).toBe('Boa tarde');
  });

  it('retorna "Boa noite" à noite e madrugada (18h–04h)', () => {
    expect(getSalutation(at(18))).toBe('Boa noite');
    expect(getSalutation(at(23))).toBe('Boa noite');
    expect(getSalutation(at(0))).toBe('Boa noite');
    expect(getSalutation(at(4))).toBe('Boa noite');
  });
});

describe('pickGreeting', () => {
  afterEach(() => vi.restoreAllMocks());

  it('inclui o primeiro nome, destacado, quando informado', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const segments = pickGreeting('Vitor', at(14));
    expect(greetingToText(segments)).toContain('Vitor');
    // O nome vem num trecho destacado (pintado na cor da marca).
    expect(segments.some((s) => s.highlight && s.text === 'Vitor')).toBe(true);
  });

  it('não deixa resíduos quando o nome está ausente', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const greeting = greetingToText(pickGreeting(undefined, at(14)));
    expect(greeting.length).toBeGreaterThan(0);
    expect(greeting).not.toContain('undefined');
    // Sem vírgula "órfã" seguida de pontuação (ex.: ", !").
    expect(greeting).not.toMatch(/,\s*[!?]/);
  });
});

describe('pickSubtitle', () => {
  it('retorna uma frase não vazia', () => {
    expect(pickSubtitle().length).toBeGreaterThan(0);
  });
});
