# WHISP authentication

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

Account rows contain UUID, normalized username, password hash, WAK verifier and credential version only. No timestamps or activity/history tables are added. Browser secrets exist only in component memory and are cleared after submission/dismissal; no browser storage is used. Application handlers never log request bodies or errors. Provider logging/retention must be reviewed before public use. No email, phone, KYC or conventional account recovery exists. WHISP-003 implements WAK renewal as described below; no communication or signaling connections exist yet.

Verification covers real hashing and HTTP Request/Response behavior with an in-memory account adapter. This is not proof of live Neon integration, SQL migration execution, browser interaction, Vercel native binary packaging, provider retention or deployment. The migration and SQL integration checks passed on disposable PostgreSQL 18; live Neon adapter integration and a browser smoke test remain required for full ticket completion.


## WHISP-003: WAK renewal

While signed in, use **Renew your WAK** and enter your current password and WAK. The server generates a replacement using the existing 32-byte CSPRNG generator. Save the displayed key, check the receipt box and confirm. Confirmation signs out all sessions; sign in again with the replacement. Renewal changes only the WAK verifier and credential version; it does not change the password, account UUID or any communication identity keys. No schema migration is needed.

- `POST /api/auth/renew`: session plus `{username,password,wak}`. Fresh credential checks must match the signed-in account. Returns `{wak,token,expiresIn:120}`. The replacement is shown only in this response; there is no retrieval endpoint.
- `POST /api/auth/renew-confirm`: same session plus `{token,wak,saved:true}`. Supplying the generated key proves possession of the response; choosing a different key fails. The signed token contains only account ID, expected credential version, session digest, new WAK verifier and expiry. Its HMAC is domain-separated from session signatures. Tokens are client-held in memory, never stored server-side or put in URLs.
- Confirmation verifies token signature, expiry, account, session binding, expected version and replacement verifier. One SQL update conditionally replaces the verifier and increments the version if both the old version and old verifier still match. Concurrent confirmations have at most one winner, including when handled by different API instances. Pending tokens cannot be replayed after success or logout.

Pending renewal expires after two minutes, and the original session must still be valid at request authorization. Abandonment, cancellation or expiry without confirmation leaves the current key unchanged. A fresh start produces another random replacement; no pending activity records or timers are stored server-side. Multiple unconfirmed tokens may coexist until expiry; the first successful confirmation invalidates the others by advancing the version. A commit requires the same session cookie, so a token cannot be moved to another signed session.

Every subsequent protected HTTP request reads the account version, so previously issued cookies are rejected after commit even before their five-minute expiry. Requests authorized before commit may finish. No active signaling connections exist yet: immediate socket closure is **not implemented or verified**. WHISP-004 must enforce expiry/version changes for live connections using an approved ephemeral adapter before claiming active signaling revocation.

If a confirmation response is lost, it may already have committed. Keep the saved replacement and try signing in with it; do not assume the old key still works. The UI preserves the pending key on request failure until dismissal/timeout and explains this uncertainty. Refreshing or closing the page loses the in-memory pending key/token. There is no conventional recovery if the active key is lost. The existing hosted-authentication guard and provider retention limitations remain unchanged.

## Account database routines

`accounts.ts` calls six versioned PostgreSQL stored functions defined in `apps/api/prisma/migrations/003_account_functions.sql`: `whisp_account_find`, `whisp_account_by_id`, `whisp_account_create`, `whisp_account_rotate`, `whisp_account_revoke` and `whisp_account_delete`, all in the `public` schema. PostgreSQL functions are used rather than `CALL` procedures because these operations return account rows or a boolean directly to the Neon HTTP driver. Each operation still executes a database call; this change centralizes SQL rather than caching results or promising a speed improvement.

Apply migration 003 with the existing `npm run db:migrate` workflow to the intended development database before using this version of the API. Previously applied migrations remain unchanged. No live database migration was performed for this refactor.

Functions use `SECURITY INVOKER`, an explicit `pg_catalog` search path, schema-qualified table references and parameterized inputs. No privileges are elevated. Default `PUBLIC` execution is revoked. If the API connects as the migration owner, it can execute them already. If it uses a separate runtime role, an operator must explicitly grant that role EXECUTE on each of the six function signatures listed in migration 003, as well as its existing schema/table permissions. Avoid granting execution to PUBLIC. Keep the database credential server-only; these routines are not public browser endpoints.

Run `tests/integration/account-functions.sql` against a disposable database after migrations through 003. It checks lookups, collisions, constraints, rotation, revocation, deletion and stale-version rejection within a rolled-back fixture transaction. `npm test` does not execute SQL integration files.
