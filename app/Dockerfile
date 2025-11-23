# ================================
# Stage 1 — Builder
# ================================
FROM node:18-alpine AS builder

WORKDIR /app

# Optimise le cache des layers
COPY package*.json ./
RUN npm ci --only=production

COPY . .

# ================================
# Stage 2 — Runtime
# ================================
FROM node:18-alpine

# Sécurité : utilisateur non-root
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

WORKDIR /app

# Copier uniquement le nécessaire
COPY --from=builder /app .

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

# Healthcheck intégré
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD wget -qO- http://localhost:3000/health || exit 1

# Labels demandés
LABEL maintainer="abraham.dacosta"
LABEL version="1.0.0"
LABEL description="SRE Assessment Application"

CMD ["node", "app.js"]
