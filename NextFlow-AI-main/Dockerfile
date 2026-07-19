# ============================================================
# Multi-stage Dockerfile for NextFlow AI (Next.js 16 + Prisma)
# ============================================================
# Produces a minimal production image using Next.js standalone
# output mode.  All env vars are injected at runtime — no .env
# files are ever copied into the image.
#
# Compatible with Vercel: the only build-time change is adding
# `output: "standalone"` to next.config.ts, which Vercel
# simply ignores (it uses its own builder).
# ============================================================

# ── Base ─────────────────────────────────────────────────────
# Shared Node.js base for all stages.
FROM node:20-alpine AS base

# libc6-compat is needed for some native Node modules on Alpine
RUN apk add --no-cache libc6-compat

WORKDIR /app

# ── Dependencies ─────────────────────────────────────────────
# Install *all* deps (including devDependencies for the build).
FROM base AS deps

COPY package.json package-lock.json ./
RUN npm ci

# ── Builder ──────────────────────────────────────────────────
# Build the Next.js app with standalone output.
FROM base AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate the Prisma client so the build can reference it.
RUN npx prisma generate

# Next.js collects anonymous telemetry — disable in CI / Docker.
ENV NEXT_TELEMETRY_DISABLED=1

# ── IMPORTANT ────────────────────────────────────────────────
# next.config.ts must contain  output: "standalone"  for the
# Docker build to produce a self-contained server bundle.
# The Dockerfile does NOT patch next.config.ts; instead, a
# build-time env var is used to enable standalone output.
# See: https://nextjs.org/docs/app/api-reference/config/next-config-js/output
# ── ────────────────────────────────────────────────────────
ENV NEXT_PRIVATE_STANDALONE=true

# Build-time env vars that Next.js needs to compile pages.
# These are dummy values — the real secrets are injected at
# runtime.  NEXT_PUBLIC_* vars are inlined at build time, so
# they MUST be provided here (or overridden via docker build
# --build-arg).
ARG NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=""
ARG NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
ARG NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"

ENV NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=$NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
ENV NEXT_PUBLIC_CLERK_SIGN_IN_URL=$NEXT_PUBLIC_CLERK_SIGN_IN_URL
ENV NEXT_PUBLIC_CLERK_SIGN_UP_URL=$NEXT_PUBLIC_CLERK_SIGN_UP_URL

RUN npm run build

# ── Runner ───────────────────────────────────────────────────
# Minimal production image — only the standalone output + static
# assets + public folder.
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Run as non-root for security.
RUN addgroup --system --gid 1001 nodejs && \
    adduser  --system --uid 1001 nextjs

# Copy the standalone server bundle.
COPY --from=builder /app/.next/standalone ./

# Copy static assets that the standalone output does not include.
COPY --from=builder /app/.next/static ./.next/static

# Copy public assets (favicon, images, etc.).
COPY --from=builder /app/public ./public

# Copy Prisma schema + generated client so the runtime can talk
# to the database.  The generated client lives inside
# node_modules/.prisma — which is already included in the
# standalone output — but the schema is needed for potential
# runtime introspection.
COPY --from=builder /app/prisma ./prisma

# The standalone server writes its cache here at runtime.
RUN mkdir -p .next && chown nextjs:nodejs .next

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Start the standalone Next.js server.
CMD ["node", "server.js"]