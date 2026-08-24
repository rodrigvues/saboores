# syntax=docker/dockerfile:1
#
# API do Saboores (Express + Prisma).
#
# Imagem base: Debian slim (glibc) em vez de Alpine (musl) de propósito — o
# `bcrypt` distribui binários pré-compilados para glibc, então não precisamos de
# toolchain C++ na build. `openssl` é requisito dos engines do Prisma.

# ── Stage 1: build ───────────────────────────────────────────────────────────
FROM node:22-bookworm-slim AS builder

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Deps primeiro: essa camada só invalida quando o lockfile muda.
COPY package.json package-lock.json ./
RUN npm ci

# O client do Prisma é gerado a partir do schema, então precisa vir antes do tsc.
COPY prisma ./prisma
RUN npx prisma generate

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# ── Stage 2: runtime ─────────────────────────────────────────────────────────
FROM node:22-bookworm-slim AS runtime

WORKDIR /app
ENV NODE_ENV=production

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./

# node_modules vem completo (com devDependencies) de propósito: o entrypoint usa
# o CLI do Prisma para aplicar as migrations e o `tsx` para rodar o seed. Trocar
# por `npm prune --omit=dev` deixaria a imagem menor, mas exigiria um segundo
# container só para migrar.
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY prisma ./prisma

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

USER node
EXPOSE 3333

HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3333)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "dist/server.js"]
