# WHISP-002 authentication

## Local setup and deployment boundary

Run `npm ci`, copy `.env.example` to `.env`, configure a development database and generate a random 32-byte session secret using the command in the example. Apply `npm run db:migrate` only to the intended development branch, then `npm run dev`. No live migration was run for this ticket. The existing SQL runner and parameterized Neon HTTP adapter are preserved; the account migration is in `apps/api/prisma/migrations/002_accounts.sql`. There is no Prisma ORM/schema in this scaffold.

Set `AUTH_LOCAL_DEMO=true` for the single-process loopback API. This mode uses an HTTP-only, SameSite=Strict cookie without Secure to support local HTTP. It must not be exposed publicly. Production and Vercel authentication fail closed with 503: there is no approved shared volatile rate limiter. Do not remove this guard until a bounded, non-durable cross-instance limiter is integrated and tested. No new external services or paid resources were created.

## Routes and behavior

All routes are under `/api/auth/`; all responses disable caching. POST requests require an Origin matching server-only `AUTH_ORIGIN`. Request bodies are limited to 4096 bytes and three seconds. JSON schemas reject extra fields. Username is trimmed, ASCII lowercased, and limited to 3–32 letters/digits/underscores. Passwords are untrimmed and 12–128 characters.

- `POST signup`: `{username,password,confirmation}`; 201 returns `{wak}` once. No session is issued. Save the WAK before dismissing it; response loss means the key cannot be recovered.
- `POST login`: `{username,password,wak}`; 200 issues a five-minute signed session cookie. All credential failures use the same 401 response. Signup collisions use generic 409; account existence is not concealed against signup enumeration.
- `GET session`: protected account lookup returns only username. Every protected request checks the current credential version in the database.
- `POST logout`: requires session and matching Origin; increments credential version, revoking **all** account sessions, and clears the cookie. Already executing requests cannot be recalled.
- `POST delete`: requires session plus fresh `{username,password,wak}` for that same account; deletes atomically with a credential-version predicate and clears the cookie. Old cookies fail subsequent database authorization. Provider backups may retain historical account records according to provider policy.

Passwords use node-argon2 Argon2id (19 MiB, two iterations, one lane; random salt). WAKs contain 32 CSPRNG bytes encoded Base64URL; only a SHA-256 verifier is stored, compared using constant-time equality. WAKs are not communication keys. Sessions use HMAC-SHA256, with expiry and version in the signed payload; the secret stays server-side. Hosted cookie format uses `__Host-`, Secure, HttpOnly, SameSite=Strict and Path=/, but hosted execution remains disabled.

The local limiter holds only a global counter/window and active count: 20 operations/minute, two simultaneous operations, no queue, IPs or usernames. Rate windows expire after one minute, active slots release in finally. Missing-account password checks use a random dummy Argon2 hash to reduce username timing differences; malformed credentials fail early. These controls are process-local and reset on restart, not distributed abuse protection.

## Privacy and limitations

Account rows contain UUID, normalized username, password hash, WAK verifier and credential version only. No timestamps or activity/history tables are added. Browser secrets exist only in component memory and are cleared after submission/dismissal; no browser storage is used. Application handlers never log request bodies or errors. Provider logging/retention must be reviewed before public use. No email, phone, KYC or conventional account recovery exists. Key rotation belongs to WHISP-003; no communication or signaling connections exist yet.

Verification covers real hashing and HTTP Request/Response behavior with an in-memory account adapter. This is not proof of live Neon integration, SQL migration execution, browser interaction, Vercel native binary packaging, provider retention or deployment. The migration and SQL integration checks passed on disposable PostgreSQL 18; live Neon adapter integration and a browser smoke test remain required for full ticket completion.
