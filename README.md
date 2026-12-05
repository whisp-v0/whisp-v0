# WHISP — Portfolio POC scaffold

**Authenticate. Connect. Forward. Forget.**

Browser-based pseudonymous communication demo with password + system-generated WHISP Authentication Key (WAK), chat, audio/video, small conferences and encrypted file sharing. Intended for a personal portfolio deployment on Vercel with eligible free services.

## Start here
1. Read `docs/architecture.md`, `docs/privacy-and-threat-model.md` and `docs/verification.md`.
2. Follow `jira-tickets/README.md` and tickets WHISP-001 through WHISP-012.
3. Initialize the React/Vite/TypeScript frontend and the Node/TypeScript API in WHISP-001. Choose a Vercel-compatible framework (Hono is a candidate); add workspace manifests and install dependencies then.
4. Verify current Vercel, Neon, signaling and TURN quotas and deployment support before committing to providers.
5. Keep secrets outside source control. Never copy server secrets into VITE_ variables.

## Status
This is an intentionally unimplemented directory scaffold and engineering backlog, not a runnable app. Empty directories contain `.gitkeep`. No provider accounts were created, no dependencies were installed and no deployment, load test or security audit was performed. JIRA tickets are local Markdown specifications, not issues created in Atlassian.

## Repository map
- `apps/web`: frontend and browser-only communications/cryptography.
- `apps/api`: serverless authentication, directory, signaling and relay credential endpoints.
- `packages`: shared contracts, validation and protocol schemas.
- `infrastructure`: deployment and provider setup notes.
- `tests`: unit, integration, end-to-end, security and load tests.
- `jira-tickets`: 12 implementation tickets with acceptance criteria.
- `docs`: architecture, privacy model, and verification checklist.

## Scope
Demonstrate with 2–4 browsers and test toward 10–50 connected users as free quotas permit. 10,000 concurrency is a future scalability objective, not a demonstrated POC capability. No persistent server-side communication or user activity history; provider-side metadata retention may differ. No guarantee of absolute anonymity or zero infrastructure costs outside free quotas.
