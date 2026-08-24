import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../test/render';
import { EventCard } from './EventCard';
import type { EventListItem } from '../../types/api';

const baseEvent: EventListItem = {
  id: 'evt_1',
  title: 'Quarta do Pastel',
  description: 'Pastéis artesanais',
  kind: 'STANDARD',
  typeId: 'typ_1',
  typeTitle: 'Pastel',
  startsAt: '2026-06-17T08:00:00.000Z',
  endsAt: '2026-06-17T16:00:00.000Z',
  status: 'OPEN',
  estimatedPerPerson: null,
};

const pizzaEvent: EventListItem = {
  ...baseEvent,
  id: 'evt_pizza',
  title: 'Sexta da Pizza',
  kind: 'PIZZA_SPLIT',
  typeId: null,
  typeTitle: null,
  estimatedPerPerson: '15.00',
};

describe('EventCard', () => {
  it('mostra título, tipo e status, com link para a rodada', () => {
    renderWithProviders(<EventCard event={baseEvent} />);

    expect(screen.getByText('Quarta do Pastel')).toBeInTheDocument();
    expect(screen.getByText('Pastel')).toBeInTheDocument();
    expect(screen.getByText('Aberta')).toBeInTheDocument();

    const link = screen.getByRole('link', { name: /ver itens e pedir/i });
    expect(link).toHaveAttribute('href', '/rodadas/evt_1');
  });

  it('rotula corretamente uma rodada encerrada', () => {
    renderWithProviders(<EventCard event={{ ...baseEvent, status: 'CLOSED' }} />);

    expect(screen.getByText('Encerrada')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ver rodada/i })).toBeInTheDocument();
  });

  it('mostra selo de racha de pizza com estimativa por pessoa', () => {
    renderWithProviders(<EventCard event={pizzaEvent} />);

    expect(screen.getByText('Racha de pizza')).toBeInTheDocument();
    expect(screen.getByText(/pessoa/i)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /ver e participar/i }),
    ).toHaveAttribute('href', '/rodadas/evt_pizza');
  });
});
