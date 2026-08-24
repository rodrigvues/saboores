import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { notifyError } from './notify';

// Permite desligar o toast global de erro caso a tela já mostre o erro inline
// (formulários de conta/senha, finalização de pedido, etc.).
declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: { skipGlobalError?: boolean };
    mutationMeta: { skipGlobalError?: boolean };
  }
}

export const queryClient = new QueryClient({
  // Tratamento de erro padrão para TODO o app: um "toast" amarelo com a mensagem.
  queryCache: new QueryCache({
    onError: (error, query) => {
      // No 1º carregamento o erro já aparece inline (<DataState>); aqui só
      // avisamos quando um re-fetch em background falha (a tela tem dados).
      if (query.meta?.skipGlobalError) return;
      if (query.state.data !== undefined) notifyError(error);
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (mutation.options.meta?.skipGlobalError) return;
      notifyError(error);
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
