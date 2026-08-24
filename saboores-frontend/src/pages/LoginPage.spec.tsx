import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../test/render';
import { LoginPage } from './LoginPage';

// Evita rede no boot do SessionProvider (silent refresh) e isola a página.
vi.mock('../services/auth.service', () => ({
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  refresh: vi.fn().mockRejectedValue(new Error('sem sessão')),
  setAuthFailureHandler: vi.fn(),
}));

describe('LoginPage', () => {
  it('mostra os campos de e-mail e senha', async () => {
    renderWithProviders(<LoginPage />, { route: '/login' });

    expect(await screen.findByLabelText(/e-mail corporativo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^senha/i)).toBeInTheDocument();
  });

  it('oferece link para criar conta', async () => {
    renderWithProviders(<LoginPage />, { route: '/login' });

    expect(await screen.findByRole('link', { name: /criar conta/i })).toBeInTheDocument();
  });
});
