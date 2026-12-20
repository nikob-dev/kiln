# syntax=docker/dockerfile:1

# Deploys pass the exact Bun version from mise.lock, so the image runs what the tests ran.
ARG BUN_VERSION=1

# Build: install everything, let Vite + Nitro bundle the server into .output/, and
# bundle the one-off jobs (migrate, backup) into jobs/.
FROM oven/bun:${BUN_VERSION} AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build \
 && bun build src/jobs/migrate.ts src/jobs/backup.ts --target bun --outdir jobs

# Production dependencies from bun.lock. The server bundle imports @sentry/* as bare
# modules (vite.config.ts keeps them external for Sentry's tracing), so they must ship.
FROM oven/bun:${BUN_VERSION} AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

# Runtime. --no-install stops Bun from fetching a missing package from npm at startup:
# a missing dependency must crash the boot, not run an untested version.
FROM oven/bun:${BUN_VERSION}-slim AS runtime
# pg_dump for the backup job. Its major must be >= the database server's major.
ARG PG_MAJOR=18
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates postgresql-common \
 && /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y \
 && apt-get install -y --no-install-recommends "postgresql-client-${PG_MAJOR}" \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000
COPY --from=deps --chown=bun:bun /app/node_modules ./node_modules
COPY --from=build --chown=bun:bun /app/.output ./.output
COPY --from=build --chown=bun:bun /app/jobs ./jobs
COPY --from=build --chown=bun:bun /app/drizzle ./drizzle
USER bun
EXPOSE 3000
CMD ["bun", "--no-install", ".output/server/index.mjs"]
