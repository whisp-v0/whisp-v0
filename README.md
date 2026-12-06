# WHISP

**Authenticate. Connect. Forward. Forget.**

React/Vite/TypeScript health demo with a Node API and server-only Neon PostgreSQL adapter. Local authentication is implemented in WHISP-002; communications are planned in later tickets. See [authentication setup and limitations](docs/authentication.md).

## Local setup

Use Node **24.x** (`nvm use`) and npm **11.x**. From the repository root:

```sh
npm ci
npm run check
npm run dev
```

Open http://127.0.0.1:5173 and select **Check API health**. Vite proxies `/api` to the local API on port 3001. No environment file or database is needed for the frontend or liveness check.

For database readiness, copy `.env.example` to `.env`, replace the placeholder with a Neon pooled connection URL including `sslmode=require`, then restart the API. Do not commit `.env` or put database credentials in `VITE_` variables.

```sh
npm run db:migrate
curl --fail http://127.0.0.1:3001/api/ready
```

Migrations run explicitly, never during builds or health checks. The initial migration creates a migration ledger; migration 002 adds the account table. Run one migration job at a time against the intended database branch. The runner applies each pending SQL file and its ledger insert in one transaction; applied files must not be edited. The `prisma/migrations` path is inherited from the scaffold; this runner uses SQL directly, with no Prisma dependency.

## Commands and routes

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite and local API together |
| `npm run build` | Typecheck all code and build frontend |
| `npm run lint` | Lint source and configuration |
| `npm run typecheck` | Check TypeScript without emitting files |
| `npm test` | Test health behavior and environment validation |
| `npm run check` | Lint, test, typecheck and build |
| `npm run db:migrate` | Apply SQL migrations using local `.env` |

`GET /api/health` returns `200 {"status":"ok"}` without contacting Neon. `GET /api/ready` runs `SELECT 1` and returns 200 or a generic 503. Both support HEAD, reject other methods with 405, and disable caching. Readiness is a manual deployment check: do not poll it continuously, which keeps database compute awake. Vercel functions have a ten-second execution cap.

## Deploy

Follow [Vercel setup](infrastructure/vercel/README.md) and [Neon setup](infrastructure/neon/README.md). Set the Vercel project root to this repository root, not `apps/web`. Root `api/` files expose the serverless functions; implementation stays in `apps/api`.

Deployment evidence and remaining checks live in [verification](docs/verification.md). A configured deployment is not evidence of a live HTTPS preview: record its URL and successful checks after deployment.

## Repository map and boundaries

- `apps/web`: browser app; no database imports or server secrets.
- `apps/api`: server configuration, health logic, database adapter and SQL migrations.
- `api`: Vercel function entrypoints.
- `packages`: reserved for shared contracts, validation and protocol in later tickets.
- `infrastructure`: provider setup, quotas, retention and cost safeguards.
- `tests`: behavior checks; `jira-tickets`: implementation backlog.

Read [architecture](docs/architecture.md) and [privacy model](docs/privacy-and-threat-model.md). Authentication stores only account credentials and verifiers; no messages or activity are stored. The migration ledger stores schema filenames only. Application request/error logging and analytics are absent; providers may retain operational metadata. Database credentials are used exclusively by backend code; Neon remains a credential-protected public service, not a private-network database.

No provider account, billing control or live deployment has been configured by this implementation. No production-readiness, audited-security or concurrency claim is made.
