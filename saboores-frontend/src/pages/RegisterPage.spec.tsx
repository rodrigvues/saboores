import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test/render';
import { RegisterPage } from './RegisterPage';

vi.mock('../services/auth.service', () => ({
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  refresh: vi.fn().mockRejectedValue(new Error('sem sessão')),
  setAuthFailureHandler: vi.fn(),
}));

import { register as apiRegister } from '../services/auth.service';

describe('RegisterPage', () => {
  it('valida domínio do e-mail e confirmação de senha antes de enviar', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />, { route: '/register' });

    await user.type(await screen.findByPlaceholderText('Nome'), 'Ana');
    await user.type(screen.getByPlaceholderText('Sobrenome'), 'Silva');
    await user.type(screen.getByPlaceholderText(/example\.com/i), 'ana@outrodominio.com');
    await user.type(screen.getByPlaceholderText(/mínimo 8/i), 'senha12345');
    await user.type(screen.getByPlaceholderText('••••••••'), 'diferente');
    await user.click(screen.getByRole('button', { name: /criar conta/i }));

    expect(await screen.findByText(/@example\.com/i)).toBeInTheDocument();
    expect(await screen.findByText(/senhas não conferem/i)).toBeInTheDocument();
    expect(apiRegister).not.toHaveBeenCalled();
  });
});
