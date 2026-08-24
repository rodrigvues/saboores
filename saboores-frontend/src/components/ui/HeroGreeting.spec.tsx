import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen } from '@testing-library/react';
import { renderWithProviders } from '../../test/render';
import { HeroGreeting } from './HeroGreeting';

describe('HeroGreeting', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Saudação determinística (primeiro construtor inclui o nome).
    vi.spyOn(Math, 'random').mockReturnValue(0);
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('mostra "digitando" e depois revela a saudação com o nome', () => {
    renderWithProviders(<HeroGreeting name="Vitor" />);

    // Durante a animação, a saudação ainda não está visível.
    expect(screen.queryByText(/Vitor/)).not.toBeInTheDocument();
    expect(screen.getByText('Carregando saudação…')).toBeInTheDocument();

    // Passados os segundos da animação, a saudação aparece como título.
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Vitor/);
  });
});
