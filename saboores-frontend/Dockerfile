# syntax=docker/dockerfile:1
#
# SPA do Saboores: build com Vite, servida por Nginx.
#
# Atenção: variáveis VITE_* são resolvidas em BUILD TIME (o Vite as embute no
# bundle). Por isso elas entram como `ARG` aqui — mudar uma delas exige rebuild,
# não só restart do container. E, como vão para o bundle, nunca são segredo.

# ── Stage 1: build ───────────────────────────────────────────────────────────
FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL
ARG VITE_ALLOWED_EMAIL_DOMAIN
ARG VITE_PIX_KEY
ARG VITE_PIX_QR_URL
ENV VITE_API_URL=$VITE_API_URL \
    VITE_ALLOWED_EMAIL_DOMAIN=$VITE_ALLOWED_EMAIL_DOMAIN \
    VITE_PIX_KEY=$VITE_PIX_KEY \
    VITE_PIX_QR_URL=$VITE_PIX_QR_URL

RUN npm run build

# ── Stage 2: runtime ─────────────────────────────────────────────────────────
FROM nginx:1.27-alpine AS runtime

# O template é processado por envsubst no start do container (recurso da imagem
# oficial), então BACKEND_ORIGIN pode ser trocado sem rebuild. O FILTER limita a
# substituição às variáveis BACKEND_*, para o envsubst não tocar nas variáveis
# do próprio nginx ($host, $uri, ...).
ENV BACKEND_ORIGIN=http://backend:3333 \
    NGINX_ENVSUBST_FILTER=^BACKEND_
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=5 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1
