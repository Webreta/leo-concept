# ---------- Build ----------
FROM node:22-bookworm-slim AS builder
WORKDIR /app

# better-sqlite3 hazır binary bulamazsa kaynaktan derlenir
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 make g++ ca-certificates \
 && rm -rf /var/lib/apt/lists/*

# postinstall "prisma generate" çalıştırdığı için şema da bu adımda gerekli
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma/schema.prisma ./prisma/schema.prisma
RUN npm ci --no-audit --no-fund

COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx prisma generate && npm run build

# Repodaki içerik /seed altına ayrılır; açılışta kalıcı disklere kopyalanır
RUN mkdir /seed \
 && mv public/uploads /seed/uploads \
 && mv prisma/dev.db /seed/dev.db

# ---------- Çalışma ----------
FROM node:22-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=80 \
    DATABASE_URL=file:/app/data/leo.db

COPY --from=builder /seed /seed
COPY --from=builder /app ./
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# Kalıcı diskler: /app/data (veritabanı) ve /app/public/uploads (görseller)
EXPOSE 80
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node_modules/.bin/next", "start", "-H", "0.0.0.0"]
