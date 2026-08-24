# Saboores

Um app para organizar **rachas de comida entre amigos e colegas** evitando grupos de WhatsApp caóticos

Nasceu de dois problemas reais e bem específicos:

1. **A quarta do pastel.** Toda quarta-feira alguém vai buscar pastel na paróquia
   ao lado do escritório. Faltava organização.
2. **O racha da pizza.** Sempre que era feito um racha de pizza em grupos grandes, ficava complicado a escolha de saboores apenas por troca de mensagens.

O Saboores resolve os dois com o mesmo conceito: uma **rodada** que abre, recebe
pedidos, fecha, e presta contas.

> Projeto pessoal, escrito para resolver um problema meu de verdade. Está público
> como portfólio e material de estudo

---

## Os dois tipos de rodada

O modelo (`Event.kind`) distingue dois fluxos que compartilham autenticação,
permissões, notificações e ranking:

### 🥟 Encomenda (`STANDARD`) — a quarta do pastel

Preço fixo por item, conhecido antes da compra.

O organizador cadastra um **tipo** (ex.: "Pastelaria da Paróquia") com seus
**itens** e preços, abre a rodada e define a janela de pedidos. Cada pessoa monta
seu carrinho, finaliza o pedido e paga via Pix. O organizador acompanha os pedidos,
confirma pagamentos, e na hora de buscar tem a **visão consolidada**. Quantos de
cada sabor no total. Na entrega, marca cada pedido como entregue.

Suporta **taxa de serviço** por pedido (`hasServiceFee`) e **limite de itens por
pedido** configurável por rodada, para evitar o pedido-trote de 200 pastéis.

### 🍕 Racha de pizza (`PIZZA_SPLIT`) — rateio do custo real

Aqui o preço **não é conhecido de antemão**: descobre-se na nota fiscal. O fluxo é
invertido.

1. **Participação.** Cada pessoa entra na rodada informando **quantas fatias
   costuma comer**, vota nos sabores que quer ("topo esse") e responde perguntas
   sim/não (ex.: "vai querer refrigerante?"). Tem 10 minutos para editar; depois,
   só o organizador mexe.
2. **Sugestão.** Um [motor de cálculo puro](saboores-backend/src/services/pizzaSplit.engine.ts)
   soma as fatias, divide pelas fatias por pizza e sugere **quantas pizzas pedir,
   de quais sabores** — distribuindo proporcionalmente aos votos pelo *método do
   maior resto*, para o total de pizzas fechar exato. Salgadas e doces são contadas
   separadamente. Tudo em tom de sugestão (≈).
3. **Fechamento.** O organizador trava as escolhas, compra, e registra o **custo
   real** com uma **evidência** (foto da nota).
4. **Rateio.** O custo real é dividido **igualmente** entre os participantes,
   em **centavos inteiros** — sem erro de ponto flutuante e sem centavo sobrando.
   Cada um vê exatamente quanto deve, com a chave Pix e o QR Code da rodada.

Quem come mais não paga mais: a informação de fatias serve para **acertar a
quantidade de pizza**, não para cobrar. Era como o grupo já fazia, o app só
tornou a conta auditável.

## Papéis

| Papel | Pode |
| --- | --- |
| `USER` | Participar de rodadas, pedir, cancelar o próprio pedido, ver ranking e perfis |
| `ORGANIZER` | Tudo acima + criar e gerenciar **as rodadas às quais está vinculado** |
| `ADMIN` | Tudo acima + gerenciar usuários (ativar/desativar, resetar senha) e sabores globais |

O vínculo organizador↔rodada é explícito (`EventOrganizer`): criar uma rodada dá
acesso a ela, e um organizador pode **convidar** outro para ajudar. Ações
sensíveis (convite, remoção, mudança de status, reset de senha) vão para uma
tabela de **auditoria** com autor, alvo e o de→para.

## Outros recursos

- **Ranking e perfis públicos** — 10 pontos por rodada + 5 por item, com perfil
  (apelido, bio, time, avatar) e cache curto em memória.
- **Notificação de nova rodada** — cron in-process que anuncia rodadas que abriram.
  Cada rodada é "reivindicada" atomicamente antes do envio, então dispara e-mail
  uma única vez mesmo com o job concorrente ou várias instâncias rodando.
- **Recuperação de senha** — token de uso único (só o hash é guardado), resposta
  sempre genérica para não permitir enumerar contas, e todas as sessões revogadas
  na troca.

---

## Stack

**Backend** — Node + TypeScript, Express 5, Prisma + PostgreSQL, Zod, JWT
(`jsonwebtoken`), bcrypt, Helmet, `express-rate-limit`, Nodemailer, `node-cron`,
Supabase Storage (uploads).

**Frontend** — React 19 + TypeScript, Vite, Mantine 9, TanStack Query 5, React
Router 7, React Hook Form + Zod, Axios, Recharts, Tailwind (só utilities), Vitest
+ Testing Library.

## Como rodar

### Com Docker (recomendado)

Só precisa de Docker. Sobe Postgres + API + SPA, aplica as migrations e popula o
catálogo inicial:

```bash
cp .env.example .env
```

Gere um `JWT_SECRET` e cole no `.env` (é a única variável obrigatória):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

```bash
docker compose up --build
```

| Serviço | Onde |
| --- | --- |
| App | http://localhost:8080 |
| API | http://localhost:3333/health |
| Banco | `localhost:5432` (user/senha/base: `saboores`) |

Crie sua conta pelo próprio cadastro. Para virar `ADMIN`, coloque o e-mail em
`ADMIN_EMAILS` no `.env` **antes** de se registrar (a promoção acontece no
cadastro).

Comandos úteis:

```bash
docker compose logs -f backend    # acompanhar a API (o link de reset de senha sai aqui)
docker compose down               # parar
docker compose down -v            # parar e apagar o banco
```

> As variáveis `VITE_*` são embutidas no bundle em tempo de build. Ao mudar uma
> delas no `.env`, rode `docker compose up --build` de novo.

### Sem Docker

Precisa de Node 22+ e um PostgreSQL rodando.

```bash
# ── Backend (http://localhost:3333) ──
cd saboores-backend
npm install
cp .env.example .env          # ajuste DATABASE_URL e JWT_SECRET
npx prisma migrate dev
npm run prisma:seed
npm run dev
```

```bash
# ── Frontend (http://localhost:5173) ──
cd saboores-frontend
npm install
npm run dev
```

O Vite faz proxy de `/api` para `http://localhost:3333`, então o cookie de refresh
fica *first-party* e não há CORS no caminho — o mesmo arranjo de produção.

## Variáveis de ambiente

Cada pasta tem seu `.env.example` documentado; a raiz tem o do `docker compose`.
Nenhum `.env` real é versionado.

**Backend** — obrigatórias: `DATABASE_URL`, `JWT_SECRET`. As demais têm default e
degradam de forma explícita:

| Variável | Para quê | Sem ela |
| --- | --- | --- |
| `ADMIN_EMAILS` | E-mails promovidos a `ADMIN` no cadastro | Ninguém vira admin automaticamente |
| `ALLOWED_EMAIL_DOMAIN` | Restringe o cadastro a um domínio | Qualquer e-mail válido se cadastra |
| `CORS_ORIGIN` | Origens liberadas | **Libera todas** — defina em produção |
| `COOKIE_SECURE` | Força `Secure` no cookie de refresh | Liga sozinho quando `NODE_ENV=production` |
| `GMAIL_USER` / `GMAIL_APP_PASSWORD` | Envio de e-mail (SMTP) | Em dev, imprime o e-mail no console |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | Upload de avatar e evidência | Só os uploads falham, com erro claro |
| `JOBS_ENABLED` | Liga o cron de notificações | Ligado fora de `test` |

**Frontend** — todas opcionais. Atenção: tudo com prefixo `VITE_` **vai para o
bundle e é público**. Não existe segredo de auth no front (o refresh é cookie
`httpOnly`; o access token vive só em memória).

## Estrutura

```
.
├── docker-compose.yml        # Postgres + API + SPA
├── .env.example              # variáveis do compose
├── saboores-backend/         # API Express + Prisma  → README próprio
│   ├── prisma/               # schema, migrations e seed
│   └── src/
│       ├── routes/           # definição das rotas + middlewares por rota
│       ├── controllers/      # HTTP: request → service → response
│       ├── services/         # regras de negócio (inclui o motor do racha)
│       ├── repositories/     # acesso ao banco via Prisma
│       ├── schemas/          # validação de entrada (Zod)
│       ├── dtos/             # o que sai na resposta (nunca a entidade crua)
│       ├── middlewares/      # auth, autorização, rate limit, upload
│       ├── lib/              # jwt, senha, e-mail, storage, prisma client
│       └── jobs/             # cron de notificação
└── saboores-frontend/        # SPA React + Vite     → README próprio
```

O backend segue **rota → controller → service → repository**: o controller não
sabe SQL, o service não sabe HTTP, e a resposta sempre passa por um DTO — nenhuma
entidade do Prisma vaza direto para o cliente (é o que mantém `passwordHash` longe
da API).

## API

Todas as rotas exigem `Authorization: Bearer <access token>`, exceto as de auth
marcadas como públicas.

<details>
<summary><strong>Endpoints</strong></summary>

**Auth** — `/auth`

| Método | Rota | Acesso |
| --- | --- | --- |
| `POST` | `/register` | público (rate limit) |
| `POST` | `/login` | público (rate limit) |
| `POST` | `/refresh` | cookie de refresh |
| `POST` | `/logout` | público |
| `GET` | `/me` | autenticado |
| `POST` | `/change-password` | autenticado |
| `POST` | `/logout-all` | autenticado |
| `POST` | `/forgot-password` | público (rate limit) |
| `PATCH` | `/forgot-password` | público (token) |

**Rodadas** — `/events`

| Método | Rota | Acesso |
| --- | --- | --- |
| `GET` | `/` · `/:id` · `/:id/participants` | autenticado |
| `GET` | `/managed` | organizador/admin |
| `POST` | `/` | autenticado (torna-se organizador) |
| `PATCH` | `/:id` | organizador da rodada |
| `GET` | `/:id/orders` · `/:id/summary` | organizador da rodada |
| `POST` | `/:id/lock` · `/:id/cost` | organizador da rodada |
| `POST` | `/:id/invite` | organizador da rodada |
| `GET` | `/:id/organizers` | organizador da rodada |
| `DELETE` | `/:id/organizers/:userId` | organizador da rodada |

**Pedidos** — `/orders`

| Método | Rota | Acesso |
| --- | --- | --- |
| `POST` | `/` | autenticado |
| `GET` | `/` · `/participation/:eventId` | autenticado (só os próprios) |
| `PATCH` | `/:id` · `/:id/cancel` | dono do pedido |
| `PATCH` | `/:id/confirm-payment` · `/:id/deliver` · `/:id/cancel-by-organizer` | organizador da rodada |

**Catálogo** — `/types` (`GET /`, `POST /`, `GET /:id`, `PATCH /:id` — dono do
tipo) · `/flavors` (`GET /`, `GET /manage`, `POST /`, `PATCH /:id`) ·
`/preference-questions` (`GET /`)

**Pessoas** — `/profile` (`GET|PATCH /me`, `POST /me/avatar`, `GET /:id`) ·
`/ranking` (`GET /`) · `/users` (`GET /`, `POST /:id/reset-password`,
`PATCH /:id/status` — **admin**)

**Infra** — `GET /health`

</details>

## Notas de segurança

O que já está no código:

- Senha com **bcrypt**; nunca sai em resposta (barrada nos DTOs).
- **Access token** JWT curto (15 min, em memória) + **refresh token rotacionado**
  em cookie `httpOnly` — só o hash do refresh vai para o banco.
- **Rate limit** em login/registro (10/15min) e em reset de senha (5/15min).
- **Helmet**, `trust proxy` para `req.ip` correto atrás de proxy.
- Erros de login **genéricos** e reset de senha com resposta sempre igual, para
  não permitir enumerar contas.
- Validação de **toda** entrada com Zod, e autorização por middleware dedicado
  (`requireAuth`, `requireAdmin`, `requireEventAccess`, ...).
- Env validado no boot com Zod: falta `JWT_SECRET` → o processo **não sobe**.

Se você for publicar isto em algum lugar:

- Defina `CORS_ORIGIN` — vazio libera todas as origens.
- Sirva por **HTTPS** e deixe `COOKIE_SECURE` ligado (`NODE_ENV=production` já
  liga). A configuração do compose desliga porque é HTTP em `localhost`.
- Gere um `JWT_SECRET` novo e único. Nunca reaproveite o de desenvolvimento.
- Os buckets do Supabase são **públicos** por padrão neste setup: avatares e
  evidências de custo ficam acessíveis por URL a quem tiver o link.
- Não commite `.env`. Só `.env.example` é versionado — o `.gitignore` da raiz
  cobre isso, mas confira antes de cada push.

## Testes

```bash
cd saboores-frontend && npm run test    # Vitest: utils, sessão, http, páginas, serviços
cd saboores-backend  && npm run test:engine  # motor de rateio do racha
```

O motor do racha é um módulo **puro**, sem I/O — é o pedaço com mais regra de
negócio e o mais fácil de testar. Se você for ler só um arquivo deste repo,
recomendo [`pizzaSplit.engine.ts`](saboores-backend/src/services/pizzaSplit.engine.ts).

## Licença

[MIT](LICENSE) — use como quiser.
