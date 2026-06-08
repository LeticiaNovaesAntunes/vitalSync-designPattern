# ---- Build stage ----
FROM node:20-slim AS build
WORKDIR /app

# OpenSSL é exigido pelos engines do Prisma
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx prisma generate
RUN npm run build

# ---- Runtime stage ----
FROM node:20-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
# Mantém o CLI do Prisma (dependency) para rodar "migrate deploy" no boot
RUN npm ci --omit=dev

# Prisma client gerado + schema/migrations + código compilado
COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/dist ./dist

EXPOSE 3333
CMD ["node", "dist/infra/http/fastify/server.js"]
