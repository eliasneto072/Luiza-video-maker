# ===========================================
#  Dockerfile de Produção — Backend
#  Build multi-stage: compila o TypeScript e
#  gera uma imagem final enxuta só com o necessário.
# ===========================================

# ---------- Estágio 1: Build ----------
FROM node:20-alpine AS builder

# OpenSSL é exigido pelo Prisma (a imagem alpine não o inclui por padrão).
RUN apk add --no-cache openssl

WORKDIR /app

# Instala dependências (inclui devDependencies para compilar)
COPY package*.json ./
RUN npm ci

# Copia o schema do Prisma e gera o client
COPY prisma ./prisma
RUN npx prisma generate

# Copia o restante do código e compila o TypeScript
COPY . .
RUN npm run build

# Compila o seed separadamente (fica em dist/prisma/seed.js).
# Assim ele roda em produção com `node`, sem precisar do tsx.
RUN npm run build:seed


# ---------- Estágio 2: Produção ----------
FROM node:20-alpine AS production

# OpenSSL também é necessário em runtime (migrate deploy + engine do Prisma).
RUN apk add --no-cache openssl

WORKDIR /app

ENV NODE_ENV=production

# Instala apenas as dependências de produção
COPY package*.json ./
RUN npm ci --omit=dev

# Copia o Prisma e regenera o client no ambiente final
COPY prisma ./prisma
RUN npx prisma generate

# Copia o código já compilado do estágio de build
COPY --from=builder /app/dist ./dist

EXPOSE 3333

# Sobe a aplicação em produção:
#   1. aplica as migrations pendentes
#   2. roda o seed compilado (idempotente — garante a conta de acesso)
#   3. inicia a API
# Tudo com `node` puro, sem ferramentas de desenvolvimento.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/prisma/seed.js && node dist/server.js"]
