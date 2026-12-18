# syntax=docker/dockerfile:1

FROM node:22-alpine AS base
WORKDIR /app

FROM base AS deps
RUN apk add --no-cache openssl libc6-compat
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
RUN apk add --no-cache openssl libc6-compat
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Nilai placeholder build-time (tidak mengandung secret; env runtime dimasukkan saat container dijalankan)
ENV NEXT_TELEMETRY_DISABLED=1
ENV DATABASE_URL="postgresql://build_user:build_placeholder@127.0.0.1:5432/educore_portal?schema=public"
ENV AUTH_SECRET="build-time-only-placeholder-secret-32chars"
RUN npx prisma generate && npm run build

FROM base AS runner
RUN apk add --no-cache openssl libc6-compat curl
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/data/excel-course ./data/excel-course
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

# Direktori mount runtime untuk soal & audio TOEFL (tidak di-bake ke image maupun GitHub)
RUN mkdir -p /app/data /app/public/media/toefl-audio && chown -R nextjs:nodejs /app/data /app/public/media

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD curl -fsS http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server.js"]
