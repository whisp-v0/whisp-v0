# WHISP-001 — Project initialization and Vercel deployment

**Issue type:** Story  
**Priority:** High  
**Status:** To Do  
**Assignee:** Unassigned  
**Depends on:** None

## Objective
Initialize monorepo and deploy a minimal web/API health demo.

## Implementation subtasks
- [ ] Choose package manager/workspaces and supported Node runtime; initialize React/Vite/TS and Vercel-compatible API.
- [ ] Configure Neon connection, migrations, env validation, lint/typecheck/test scripts and preview deployment.
- [ ] Check free-tier eligibility, quotas and provider retention; set spending safeguards.

## Acceptance criteria
- [ ] Clean clone installs and builds using documented commands.
- [ ] Vercel HTTPS preview serves frontend and health endpoint.
- [ ] No secrets in repository or client bundle; DB reachable only through backend.
- [ ] Provider limitations and setup documented.

## Deliverables
Workspace manifests, app entrypoints, deployment configuration, setup README.

## Definition of done
- [ ] Acceptance criteria checked with evidence.
- [ ] Relevant tests pass; no secrets or user activity persisted.
- [ ] Documentation and known limitations updated.
