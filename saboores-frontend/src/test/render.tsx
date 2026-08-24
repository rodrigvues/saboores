import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { theme } from '../theme';
import { SessionProvider } from '../contexts/SessionProvider';
import { CartProvider } from '../contexts/CartProvider';
import { ConfirmProvider } from '../contexts/ConfirmProvider';

interface ProviderOptions extends Omit<RenderOptions, 'wrapper'> {
  route?: string;
  withRouter?: boolean;
  withSession?: boolean;
  withCart?: boolean;
  withConfirm?: boolean;
}

/** Renderiza um componente com todos os providers do app (configuráveis). */
export function renderWithProviders(ui: ReactElement, options: ProviderOptions = {}) {
  const {
    route = '/',
    withRouter = true,
    withSession = true,
    withCart = true,
    withConfirm = true,
    ...rest
  } = options;

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  function Wrapper({ children }: { children: ReactNode }) {
    let node: ReactNode = children;
    if (withConfirm) node = <ConfirmProvider>{node}</ConfirmProvider>;
    if (withCart) node = <CartProvider>{node}</CartProvider>;
    if (withSession) node = <SessionProvider>{node}</SessionProvider>;
    node = <QueryClientProvider client={queryClient}>{node}</QueryClientProvider>;
    if (withRouter) node = <MemoryRouter initialEntries={[route]}>{node}</MemoryRouter>;
    return (
      <MantineProvider theme={theme} env="test">
        {node}
      </MantineProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...rest });
}
