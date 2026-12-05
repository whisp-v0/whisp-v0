# WHISP-001 — Project initialization and Vercel deployment

**Issue type:** Story  
**Priority:** High  
**Status:** In Progress — implementation complete; live provider verification pending
**Assignee:** Unassigned  
**Depends on:** None

## Objective
Initialize monorepo and deploy a minimal web/API health demo.

## Implementation subtasks
- [x] Choose package manager/workspaces and supported Node runtime; initialize React/Vite/TS and Vercel-compatible API.
- [ ] Configure Neon connection, migrations, env validation, lint/typecheck/test scripts and preview deployment.
- [ ] Check free-tier eligibility, quotas and provider retention; set spending safeguards.

## Acceptance criteria
- [x] Clean clone installs and builds using documented commands.
- [ ] Vercel HTTPS preview serves frontend and health endpoint.
- [x] No secrets in repository or client bundle; DB reachable only through backend.
- [x] Provider limitations and setup documented.

## Deliverables
Workspace manifests, app entrypoints, deployment configuration, setup README.

## Definition of done
- [ ] Acceptance criteria checked with evidence.
- [x] Relevant tests pass; no secrets or user activity persisted.
- [x] Documentation and known limitations updated.

## Implementation evidence

See [verification](../docs/verification.md#whisp-001-evidence--2026-12-05). npm workspaces, Node 24, React/Vite, native Vercel API handlers, Neon environment validation and SQL migrations, CI and setup guides are implemented. Local installation, checks, production build and HTTP smoke passed. Database connection/migrations and HTTPS preview need live provider credentials; account spending controls remain owner setup tasks. The combined subtasks above stay open until these live portions are verified.
