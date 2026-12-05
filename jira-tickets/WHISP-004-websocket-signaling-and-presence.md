# WHISP-004 — WebSocket signaling and presence

**Issue type:** Story  
**Priority:** High  
**Status:** To Do  
**Assignee:** Unassigned  
**Depends on:** WHISP-002, WHISP-003

## Objective
Establish authenticated ephemeral peer discovery and signaling.

## Implementation subtasks
- [ ] Verify Vercel realtime capability and choose shared volatile transport; document fallback if unavailable.
- [ ] Implement username lookup, presence, invitations, offer/answer/ICE routing and disconnect cleanup.
- [ ] Authenticate/authorize every envelope; bound payloads, rate limit and handle reconnects.

## Acceptance criteria
- [ ] Two distinct browsers can discover and exchange signaling events across instances.
- [ ] Unauthorized or unsolicited room messages rejected; disconnect clears presence.
- [ ] No durable signaling history, database queue or persistent room records.
- [ ] Reconnect works within documented provider constraints.

## Deliverables
Signaling adapter, protocol contracts, presence UI, cross-instance tests.

## Definition of done
- [ ] Acceptance criteria checked with evidence.
- [ ] Relevant tests pass; no secrets or user activity persisted.
- [ ] Documentation and known limitations updated.
