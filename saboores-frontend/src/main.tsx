import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';

import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/charts/styles.css';
import './index.css';

import { theme } from './theme';
import { queryClient } from './lib/queryClient';
import { SessionProvider } from './contexts/SessionProvider';
import { CartProvider } from './contexts/CartProvider';
import { ConfirmProvider } from './contexts/ConfirmProvider';
import { FeatureHintsProvider } from './contexts/FeatureHintsProvider';
import { AppRouter } from './routes/AppRouter';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Elemento #root não encontrado.');

createRoot(rootElement).render(
  <StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="light">
      <Notifications position="top-right" limit={4} />
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <CartProvider>
            <ConfirmProvider>
              <FeatureHintsProvider>
                <BrowserRouter>
                  <AppRouter />
                </BrowserRouter>
              </FeatureHintsProvider>
            </ConfirmProvider>
          </CartProvider>
        </SessionProvider>
      </QueryClientProvider>
    </MantineProvider>
  </StrictMode>,
);
