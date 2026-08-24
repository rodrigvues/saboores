# Saboores — Backend

API REST do Saboores. Visão geral do produto e como subir tudo junto (com Docker):
veja o [README da raiz](../README.md).

## Stack

- **Node 22 + TypeScript** (ESM, `module: nodenext`)
- **Express 5** — HTTP
- **Prisma 6 + PostgreSQL** — ORM e migrations
- **Zod 4** — validação de entrada e das variáveis de ambiente
- **jsonwebtoken + bcrypt** — access token e hash de senha
- **Helmet + express-rate-limit** — hardening HTTP
- **Nodemailer** (Gmail SMTP) — e-mail transacional; **Resend** fica como
  transporte alternativo em `lib/email/resend.provider.ts`
- **node-cron** — job de notificação de nova rodada
- **Supabase Storage** — upload de avatar e de evidência de custo

## Como rodar

Precisa de Node 22+ e um PostgreSQL acessível.

```bash
npm install
cp .env.example .env          # ajuste DATABASE_URL e JWT_SECRET
npx prisma migrate dev        # cria o schema
npm run prisma:seed           # sabores padrão + perguntas de preferência
npm run dev                   # http://localhost:3333
```

`GET /health` responde `{ "status": "ok" }` quando está de pé.

Scripts:

| Script | O que faz |
| --- | --- |
| `npm run dev` | `tsx watch` em `src/server.ts` |
| `npm run build` | `tsc` → `dist/` |
| `npm start` | Roda o build (`node dist/server.js`) |
| `npm run prisma:seed` | Seed idempotente do catálogo |
| `npm run test:engine` | Testes do motor de rateio do racha |

## Variáveis de ambiente

Todas descritas em [`.env.example`](.env.example). Obrigatórias: `DATABASE_URL` e
`JWT_SECRET` — o boot valida tudo com Zod em [`src/config/env.ts`](src/config/env.ts)
e **encerra o processo** se algo essencial faltar, em vez de subir num estado
inseguro.

Duas variáveis merecem atenção antes de publicar:

- **`CORS_ORIGIN`** — vazio significa *libera todas as origens*. Defina em produção.
- **`ALLOWED_EMAIL_DOMAIN`** — restringe o cadastro a um domínio (`example.com`).
  Vazio = qualquer e-mail válido pode criar conta.

## Camadas

```
rota → middleware → controller → service → repository → Prisma
```

| Pasta | Responsabilidade |
| --- | --- |
| `routes/` | Caminho + middlewares de cada endpoint |
| `middlewares/` | Autenticação, autorização, rate limit, upload |
| `controllers/` | Traduzir HTTP ↔ service. Sem regra de negócio, sem SQL |
| `services/` | Regra de negócio (inclui o motor puro do racha) |
| `repositories/` | Acesso a dados via Prisma. Sem regra de negócio |
| `schemas/` | Validação da **entrada** (Zod) |
| `dtos/` | Forma da **saída** — nenhuma entidade crua vai para o cliente |
| `lib/` | Infra: jwt, senha, e-mail, storage, prisma client |
| `jobs/` | Cron in-process |

A separação `schemas/` ↔ `dtos/` é o que mantém `passwordHash` fora de qualquer
resposta: mesmo que uma query traga o campo, o DTO não o repassa.

## Autorização

| Middleware | Garante |
| --- | --- |
| `requireAuth` | Access token válido; popula `req.user` |
| `requireAdmin` | `role === ADMIN` |
| `requireEventAccess` | `ADMIN` **ou** organizador vinculado à rodada da URL |
| `requireOrderEventAccess` | Mesma regra, resolvendo a rodada a partir do pedido |
| `requireTypeOwner` | Só quem criou o tipo pode editá-lo |

Ações sensíveis (convidar/remover organizador, mudar status de usuário, resetar
senha) registram um `AuditLog` com autor, alvo e metadados do de→para.

## Sessão

- **Access token** JWT de 15 min, enviado no header `Authorization`.
- **Refresh token** opaco em cookie `httpOnly`, **rotacionado** a cada uso e com
  apenas o *hash* persistido. `replacedByTokenId` liga a cadeia de rotação.
- `POST /auth/logout-all` revoga todas as sessões do usuário.
- Reset de senha: token de uso único (só o hash é salvo), TTL curto, resposta
  sempre genérica e revogação de todas as sessões ao concluir.

## Migrations

```bash
npx prisma migrate dev --name descricao   # criar
npx prisma migrate deploy                 # aplicar (idempotente, usado no Docker)
npx prisma studio                         # inspecionar os dados
```

## Testes

```bash
npm run test:engine
```

Cobre o [motor de rateio](src/services/pizzaSplit.engine.ts) — módulo puro, sem
I/O, onde vive a parte mais densa de regra de negócio: recomendação de quantas
pizzas pedir de cada sabor (método do maior resto) e rateio do custo real em
centavos inteiros, sem sobra de centavo.
