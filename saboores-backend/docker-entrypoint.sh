#!/bin/sh
# Prepara o banco antes de subir a API.
#
# `prisma migrate deploy` é idempotente: aplica só o que falta e não faz nada
# quando o schema já está em dia — seguro de rodar em todo start do container.
set -e

echo "→ Aplicando migrations (prisma migrate deploy)..."
npx prisma migrate deploy

# Seed opcional (sabores padrão + perguntas de preferência). O seed também é
# idempotente, mas fica desligado por padrão para não escrever em produção.
if [ "${RUN_SEED}" = "true" ]; then
  echo "→ Rodando seed (RUN_SEED=true)..."
  npx prisma db seed
fi

echo "→ Iniciando a API..."
exec "$@"
