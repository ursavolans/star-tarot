# syntax=docker/dockerfile:1

ARG BUN_VERSION=1.4.5

FROM oven/bun:${BUN_VERSION}-alpine AS builder
WORKDIR /app

COPY package.json bun.lock tsconfig.base.json ./
COPY packages/domain/package.json packages/domain/
COPY packages/ui/package.json packages/ui/
COPY apps/web/package.json apps/web/

RUN bun install --frozen-lockfile

COPY packages ./packages
COPY apps/web ./apps/web

RUN bun run build

FROM nginx:1.27-alpine AS runtime
RUN rm -f /etc/nginx/conf.d/default.conf
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/access-config.sh /docker-entrypoint.d/30-access-config.sh
RUN chmod +x /docker-entrypoint.d/30-access-config.sh
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/healthz >/dev/null 2>&1 || exit 1
