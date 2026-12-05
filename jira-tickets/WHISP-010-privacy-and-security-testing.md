# WHISP-010 — Privacy and security testing

**Issue type:** Task  
**Priority:** Highest  
**Status:** To Do  
**Assignee:** Unassigned  
**Depends on:** WHISP-003, WHISP-005, WHISP-006, WHISP-007, WHISP-008, WHISP-009

## Objective
Audit security and privacy boundaries before public demo.

## Implementation subtasks
- [ ] Execute auth, replay, XSS/CSRF, authorization, key substitution and rate-limit tests.
- [ ] Inspect schema, app logs, provider retention and ICE candidates; document gaps.
- [ ] Check cleanup and quota failure, run dependency scan and fix critical/high findings or block release.

## Acceptance criteria
- [ ] No raw secrets or communication history in WHISP-managed persistent storage.
- [ ] Peer IP leakage tests pass in supported relay-only scenarios.
- [ ] Security tests and known limitations documented; provider metadata caveat visible.
- [ ] No misleading claim of absolute anonymity or audited security.

## Deliverables
Threat model, security test suite, findings and remediation report.

## Definition of done
- [ ] Acceptance criteria checked with evidence.
- [ ] Relevant tests pass; no secrets or user activity persisted.
- [ ] Documentation and known limitations updated.
