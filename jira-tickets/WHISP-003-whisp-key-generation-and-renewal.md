# WHISP-003 — WHISP Key generation and renewal

**Issue type:** Story  
**Priority:** Highest  
**Status:** To Do  
**Assignee:** Unassigned  
**Depends on:** WHISP-002

## Objective
Rotate system-generated WAK securely without changing identity encryption keys.

## Implementation subtasks
- [ ] Add reauthentication and explicit confirmation flow; generate fresh 32-byte CSPRNG key.
- [ ] Use expiring pending renewal without persistent activity records; atomically update verifier and version.
- [ ] Invalidate previous sessions and active signaling authorization; document expiry/revocation semantics.

## Acceptance criteria
- [ ] New key is system-generated, cannot be chosen by user, and is shown once.
- [ ] Old key fails after commit; new key succeeds.
- [ ] Concurrent rotation cannot overwrite a newer version; abandoned renewal preserves old key.
- [ ] Previous sessions are rejected per stated policy; no historical raw keys stored.

## Deliverables
Renewal UI/API, credential-version middleware, race-condition tests.

## Definition of done
- [ ] Acceptance criteria checked with evidence.
- [ ] Relevant tests pass; no secrets or user activity persisted.
- [ ] Documentation and known limitations updated.
