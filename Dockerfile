# ---- Build stage ----
FROM node:22-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- Production stage ----
FROM node:22-slim
WORKDIR /app
RUN mkdir -p /data

# Dependencias de producción
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Código compilado
COPY --from=builder /app/dist ./dist

# Excluir tests y features del contenedor
COPY --from=builder /app/src ./src

EXPOSE 3000
CMD ["node", "dist/index.js"]
