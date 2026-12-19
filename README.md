# kiln

A web app with sign-up and sign-in, a Hono API under `/api`, and Postgres.
Stack: TanStack Start, Hono, better-auth, Drizzle, Bun.

## Run it

```bash
mise install          # Bun, from mise.toml
bun install
mise run db           # Postgres in OrbStack
mise run migrate
mise run dev          # http://localhost:3000
```

## Test it

```bash
bunx --bun playwright install chromium   # once
mise run check                           # tsc, biome, unit, E2E
```

## Run the production image

```bash
docker compose --profile app up --build  # http://localhost:3001
```
