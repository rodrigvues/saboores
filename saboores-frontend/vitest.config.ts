import { defineConfig } from 'vitest/config';

// Configuração dedicada de testes (Vitest). Mantida separada do vite.config.ts
// para evitar conflito de tipos entre o Vite do app e o Vite embutido no Vitest.
// Os testes são unitários/de componente (jsdom); o JSX é transformado pelo esbuild.
export default defineConfig({
  esbuild: { jsx: 'automatic', jsxImportSource: 'react' },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    globals: false,
    clearMocks: true,
    include: ['src/**/*.{spec,test}.{ts,tsx}'],
    // Env fixo dos testes: garante que a restrição opcional de domínio esteja
    // ligada (com um domínio fictício) para o teste do cadastro exercitá-la.
    env: {
      VITE_ALLOWED_EMAIL_DOMAIN: 'example.com',
    },
  },
});
