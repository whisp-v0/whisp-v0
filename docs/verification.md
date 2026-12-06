# Verification and demo checklist

- [ ] Create accounts in separate browser profiles; show WAK once, then login.
- [ ] Reject invalid credentials, rotate key, verify old key rejected and previous sessions revoked per policy.
- [ ] Find a peer, accept invitation, verify identity and exchange encrypted text.
- [ ] Place audio and video calls, toggle mute/camera and hang up.
- [ ] Join a four-person conference; leave and release tracks.
- [ ] Transfer a file; compare sender/receiver digest; reject tampering and oversize files.
- [ ] Test relay-only ICE candidates; no automatic direct fallback.
- [ ] Disconnect/reconnect signaling; no durable replay or offline queue.
- [ ] Inspect DB schema, app logs, telemetry and provider settings; document exceptions.
- [ ] Test 2–4 browsers, then 10–50 simulated connections within provider limits; capture only aggregate metrics.
- [ ] Record actual quotas, measured capacity, deployment URL and remaining risks.

Use synthetic accounts and files. Do not load test third-party systems without authorization or beyond plan limits. Do not claim production readiness, audited security or 10,000 users without evidence.

## WHISP-001 evidence — 2026-12-05

- [x] npm workspace manifests and lockfile; Node 24 runtime pinned in `.nvmrc` and `package.json`.
- [x] Clean dependency install with `npm ci` under Node 24.23.0 / npm 11.19.0 (cached registry packages); no database or credentials required.
- [x] `npm run check`: lint, four behavioral tests, TypeScript and Vite production build passed under Node 24.
- [x] Local HTTP smoke: frontend HTML and proxied health 200; missing database configuration gives redacted readiness 503; POST 405; unknown API path 404. Temporary servers stopped afterward.
- [x] Built browser assets and source contain no `DATABASE_URL`, Neon URL/driver or listed server-secret identifiers. Server adapter is imported only by backend code. No real credentials were introduced.
- [x] Provider quota/retention sources and owner setup steps documented in infrastructure READMEs; no activity-writing code or user tables added.
- [ ] Live Neon migration and successful database readiness: no provisioned database URL is available. Migration runner is typechecked but not tested against a live Neon database.
- [ ] Vercel HTTPS preview and hosted API routing: no CLI, linked Vercel project or deployment token is available. Record deployment URL here after following the setup guide.
- [ ] Confirm account eligibility and apply spending/retention safeguards in provider consoles; these settings cannot be established by repository configuration.

Unit tests inject a database probe and do not contact providers. Local smoke is an HTTP check, not browser interaction or a hosted Vercel build. All original communication-feature checklist items above remain future work. WHISP-001 remains incomplete until the live checks and account safeguards are evidenced.

### Neon connection follow-up — 2026-12-05

- PASS: Neon CLI authenticated and linked existing project `green-pond-24258879`, organization `org-silent-tooth-66518031`, existing `production` branch. Connection strings populated in ignored root `.env`; local link `.neon` is ignored too.
- PASS: App readiness handler executed read-only `SELECT 1` against Neon and returned 200. No migrations or data writes were run.
- PASS: `npm run check` under Node 24 after CLI dependency installation: lint, four tests, typecheck and production build.
- PENDING: Separate preview branch, migration execution, Vercel environment variables/HTTPS preview and account safeguards. The earlier missing-local-connection blocker is resolved; these remaining checks are unchanged.

## WHISP-002 — local authentication (2026-12-06)

- PASS: `npm run lint`, `npm test` (10 tests), `npm run typecheck`, `npm run build`, `git diff --check`.
- PASS: `psql -h 127.0.0.1 -p 55439 -d postgres -v ON_ERROR_STOP=1 -f apps/api/prisma/migrations/001_initialize.sql -f apps/api/prisma/migrations/002_accounts.sql -f tests/integration/accounts.sql` against disposable PostgreSQL 18. Constraints, account-only columns, credential-version update and deletion checked; fixture transaction rolled back and instance stopped.
- PASS: real Argon2id hashing with synthetic credentials; HTTP handler integration uses in-memory account adapter. Tests cover signup normalization/collision, absent/wrong credentials, Origin rejection, size/time limits, session tampering/expiry, protected requests, logout-all and fresh-auth deletion. These are not live Neon adapter tests.
- PASS: independent bounded review; stalled-body and initial dummy-hash concurrency findings corrected, with timeout regression test.
- NOT RUN: `npm ci` (dependencies installed using `npm install argon2@0.44.0 zod@4.1.13 -w @whisp/api`); Node 24 execution (available runtime Node 26.8.1/npm 11.19.0).
- BLOCKED: `npm audit --omit=dev` (registry DNS/network unavailable). Installation reported one high-severity advisory; scope remains unverified. No forced upgrades applied.
- NOT VERIFIED: live Neon API integration, browser interaction, Node 24/native Argon2 Vercel packaging and provider retention. No production schema changes or deployment performed.
- BLOCKED: hosted authentication intentionally returns 503 until shared non-durable rate limiting is approved/integrated. Local demo only, 20 operations/minute and two concurrent operations per process.
- Acceptance criteria: signup/verifier-only persistence, required three credentials and collision/validation behavior, unauthorized rejection and no application credential logging, and no email/phone/KYC are MET by source review, handler tests and SQL checks. Live system behavior remains NOT VERIFIED.
- Status: INCOMPLETE for full ticket completion. See [authentication](authentication.md) for configuration, routes, retention and recovery limitations. WHISP-003 remains out of scope.

## WHISP-003 — WAK renewal (2026-12-06)

- PASS: `npm run lint`, `npm run typecheck`, `npm test` (14 tests), `npm run build`. Executed with Node 26.8.1; Node 24 remains NOT VERIFIED. Dependencies unchanged; `npm ci` NOT RUN because installed dependencies were reused.
- PASS: `psql -h 127.0.0.1 -p 55439 -d postgres -v ON_ERROR_STOP=1 -f tests/integration/accounts.sql` on disposable local PostgreSQL 18 with existing account schema. Initial rotation updated one row; stale version/verifier updated zero; expected verifier and version verified. Fixtures rolled back; server stopped. This is SQL verification, not live Neon driver verification.
- PASS: handler tests use real hashing with an in-memory account adapter. They verify fresh password/current-WAK checks, rejection of client-chosen replacement, receipt confirmation, wrong-key/token rejection, token session binding, expiry while session remains valid, abandonment, logout invalidation, concurrent confirmations with exactly one winner, old-key failure/new-key success and old-session rejection.
- PASS: independent review of renewal API, signing, atomic SQL and UI. Corrected misleading cancellation and expiry messages; uncertainty after a lost confirmation response is documented.
- Acceptance criteria: MET locally — system-generated replacement shown once per issuance; old key fails/new key succeeds after commit; version compare-and-swap prevents concurrent overwrite; abandonment preserves old key; previous HTTP sessions fail version checks; no raw-key history or persistent pending records introduced.
- NOT VERIFIED: browser smoke test and live Neon integration; hosted execution still fails closed pending WHISP-002's shared transient limiter. No new infrastructure, dependencies, migration or cost. User's pre-existing `security.ts` edit preserved.
- NOT IMPLEMENTED / NOT VERIFIED: active signaling connection invalidation, because signaling does not exist yet. WHISP-004 must implement live expiry/version enforcement; no immediate socket-revocation claim is made. Requests already authorized before commit may finish.
- Status: INCOMPLETE for full ticket completion due to active signaling integration and browser/live-environment evidence. Local renewal implementation is available for review. No later ticket was implemented and no deployment/live data change occurred.

## Account stored-function refactor (2026-12-06)

- Scope: six account operations moved to migration `003_account_functions.sql`; `accounts.ts` now makes parameterized function calls. Existing API and account storage contracts preserved; no dependencies or external resources added.
- PASS: `npm run check` (lint, 14 tests, typecheck and frontend build); `git diff --check`.
- PASS: `psql -h 127.0.0.1 -p 55439 -d postgres -v ON_ERROR_STOP=1 -1 -f apps/api/prisma/migrations/003_account_functions.sql` on disposable PostgreSQL 18, followed by `psql -h 127.0.0.1 -p 55439 -d postgres -v ON_ERROR_STOP=1 -f tests/integration/account-functions.sql -f tests/integration/accounts.sql`. All six routines and existing SQL regressions passed; synthetic fixtures rolled back and server stopped.
- PASS: independent read-only review found no actionable defects. Separate runtime roles require explicit function execution grants; documented in authentication guide. SECURITY INVOKER and PUBLIC execution revocation avoid introducing privileged public routines.
- NOT RUN: `npm ci` (no dependency changes). NOT VERIFIED: Node 24 (available Node 26), live Neon adapter integration or hosted deployment. No live database changes made; migration 003 must be applied to the intended database before using this adapter.
- Status: READY FOR REVIEW for the local refactor; inherited hosted-authentication and signaling limitations remain unchanged.
