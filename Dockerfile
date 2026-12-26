# Stage 1: Build frontend with Vite
FROM node:24-slim AS builder
WORKDIR /app
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
COPY package*.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build

# Stage 2: Minimal production runtime
FROM node:24-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV STORE_MODE=demo
COPY package*.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY --from=builder /app/dist ./dist
COPY server.mjs ./
COPY api ./api
COPY engine ./engine
COPY src ./src
COPY public ./public
RUN mkdir -p /app/data
EXPOSE 3000
CMD ["node", "server.mjs"]
