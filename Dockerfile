# Stage 1: Build frontend with Vite
FROM node:24-bookworm-slim AS build
WORKDIR /app
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
ENV NODE_OPTIONS=--use-openssl-ca
ENV SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates \
  && update-ca-certificates \
  && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci --include=dev --no-fund --no-audit
COPY index.html vite.config.mjs ./
COPY src ./src
COPY public ./public
RUN npm run build

# Stage 2: Production runtime (Railway-compatible, drops root via scripts/boot.mjs)
FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV STORE_MODE=demo
ENV DB_PATH=/data/jogae.sqlite
ENV NODE_OPTIONS=--use-openssl-ca
ENV SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates \
  && update-ca-certificates \
  && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci --omit=dev --no-fund --no-audit
COPY --from=build /app/dist ./dist
COPY server.mjs ./
COPY api ./api
COPY engine ./engine
COPY scripts ./scripts
COPY src/*.mjs ./src/
COPY public ./public
RUN mkdir -p /data /app/data && chmod -R a+rX /app
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/health').then(res=>process.exit(res.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "scripts/boot.mjs"]
