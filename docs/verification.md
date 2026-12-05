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
