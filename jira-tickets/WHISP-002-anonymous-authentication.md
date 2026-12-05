# WHISP-002 — Anonymous authentication

**Issue type:** Story  
**Priority:** Highest  
**Status:** To Do  
**Assignee:** Unassigned  
**Depends on:** WHISP-001

## Objective
Create accounts and securely verify username, password and WAK.

## Implementation subtasks
- [ ] Validate normalized unique usernames and password confirmation; generate CSPRNG WAK and store only verifier.
- [ ] Implement Argon2id hashing, generic login errors, bounded concurrency and transient rate limiting.
- [ ] Implement short-lived session issuance, auth middleware, logout and deletion flow.

## Acceptance criteria
- [ ] Signup returns WAK once; account row contains no raw password or WAK.
- [ ] All three credentials required; duplicate and malformed input handled.
- [ ] Unauthorized endpoints reject requests; logs contain no credentials.
- [ ] No email, phone or KYC requested.

## Deliverables
Auth API, signup/login UI, Prisma account migration, unit/integration tests.

## Definition of done
- [ ] Acceptance criteria checked with evidence.
- [ ] Relevant tests pass; no secrets or user activity persisted.
- [ ] Documentation and known limitations updated.
