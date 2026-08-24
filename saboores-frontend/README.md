# Saboores — Frontend

SPA em React que consome a API do [`saboores-backend`](../saboores-backend).
Visão geral do produto, arquitetura e como subir tudo junto: veja o
[README da raiz](../README.md).

## Stack

- **React 19 + TypeScript + Vite**
- **Mantine 9** (`@mantine/core` + `@mantine/hooks`) — design system principal
- **TanStack Query 5** — cache/estado de servidor
- **Axios** — cliente HTTP
- **React Router 7** — rotas
- **React Hook Form + Zod** — formulários e validação
- **Tabler Icons** — ícones
- **Tailwind 4** — apenas utilities (sem o _preflight_, para não conflitar com o Mantine)
- **Recharts** (via `@mantine/charts`) — gráficos do dashboard do racha
- **Vitest + Testing Library** — testes

## Como rodar

```bash
npm install
cp .env.example .env   # opcional em dev: os defaults já funcionam
npm run dev            # http://localhost:5173
```

O backend precisa estar de pé em `http://localhost:3333` — o Vite faz proxy de
`/api` para lá (`vite.config.ts`), então o cookie de refresh fica _first-party_
e não há CORS no caminho.

Scripts:

| Script | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Typecheck (`tsc -b`) + build de produção |
| `npm run preview` | Pré-visualiza o build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Apenas o typecheck |
| `npm run test` | Testes (Vitest, _run_) |
| `npm run test:watch` | Testes em watch |

## Variáveis de ambiente (`.env`)

> ⚠️ Variáveis `VITE_*` são **embutidas no bundle** e ficam visíveis para
> qualquer visitante. Nunca coloque segredo aqui. Não há segredo de auth no
> front: a sessão usa **cookie httpOnly** (refresh) + **access token em
> memória**. A API é consumida via **mesma origem** (`/api`).

| Variável | Descrição | Padrão |
| --- | --- | --- |
| `VITE_API_URL` | Base da API (relativa, p/ cookie first-party) | `/api` |
| `VITE_ALLOWED_EMAIL_DOMAIN` | Restringe o cadastro a um domínio (espelha o backend). Vazio = qualquer domínio | — |
| `VITE_PIX_KEY` | Chave Pix exibida na finalização | — |
| `VITE_PIX_QR_URL` | (Opcional) URL da imagem do QR Code Pix | — |

> **Deploy:** `vercel.json` reescreve `/api/*` para a API. Troque
> `https://SUA-API.example.com` pela URL real do seu backend antes de publicar.

### Sessão e permissões

- **Cadastro** (`POST /auth/register`): nome, sobrenome, e-mail e senha → cria a
  conta (hash `bcrypt`) e já abre a sessão. Se `VITE_ALLOWED_EMAIL_DOMAIN`
  estiver definido, o form exige aquele domínio — mas a decisão real é do
  servidor (`ALLOWED_EMAIL_DOMAIN` no backend).
- **Login** (`POST /auth/login`): e-mail + senha. Erros são genéricos
  ("Credenciais inválidas"), para não vazar quais contas existem.
- A sessão usa **access token (memória)** + **refresh em cookie httpOnly**; ao
  recarregar a página, o _silent refresh_ restaura o login. O interceptor do
  Axios renova o access expirado de forma transparente (refresh-on-401), com
  `singleFlight` para não disparar N refreshes concorrentes.
- `role` (`USER` / `ORGANIZER` / `ADMIN`) vem do backend e alimenta os guards de
  rota (`ProtectedRoute`, `ManagerRoute`, `AdminRoute`).

## Arquitetura

```
src/
├── config/        # leitura tipada do .env
├── constants/     # limites, metadados de status, chaves de storage
├── types/         # DTOs da API
├── services/      # axios (+ interceptors de auth) e chamadas por recurso
├── lib/           # queryClient, fábrica de queryKeys, notificações
├── hooks/         # hooks do React Query (queries e mutations)
├── contexts/      # Session, Cart (+ reducer puro), Confirm, FeatureHints
├── utils/         # money, format, auth, greeting, storage (funções puras)
├── components/    # UI reutilizável (ui/, events/, orders/, cart/, admin/, panel/)
├── layouts/       # AppLayout (header/nav responsivo)
├── routes/        # AppRouter + guards com lazy-loading
├── pages/         # telas (usuário, panel/ e admin/)
└── test/          # setup + render com providers
```

Princípios: camadas separadas (serviço → hook → página), tipos espelhando a API,
dinheiro tratado em centavos (sem erro de ponto flutuante), carrinho como
**reducer puro** (fácil de testar), estados de loading/erro padronizados
(`DataState`) e _code-splitting_ por rota.

## Testes

`npm run test` cobre as partes críticas da base:

- utils puros: dinheiro, datas/formatação, e-mail, saudação, `singleFlight`
- sessão (`SessionProvider`: boot/login/register/logout, `role` do backend)
- interceptor `http` (anexa Bearer; decide refresh-on-401)
- `LoginPage` / `RegisterPage` (validação de form antes de chamar a API)
- reducer do carrinho (incluindo o limite de itens por pedido)
- serviços (uso correto de cada endpoint, com `http` mockado)
