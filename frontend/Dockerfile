# ===========================================
#  Dockerfile de Produção — Frontend
#  Build multi-stage: compila o site (Vite) e
#  serve os arquivos estáticos com Nginx, que
#  também encaminha /api para o backend.
# ===========================================

# ---------- Estágio 1: Build ----------
FROM node:20-alpine AS builder

WORKDIR /app

# Instala as dependências
COPY package*.json ./
RUN npm ci

# Copia o código e gera o build de produção (sai em /app/dist)
COPY . .
RUN npm run build


# ---------- Estágio 2: Nginx ----------
FROM nginx:alpine

# Configuração do Nginx (site + proxy /api → backend)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia o site compilado
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
