# WHISP-006 — Audio calling

**Issue type:** Story  
**Priority:** High  
**Status:** To Do  
**Assignee:** Unassigned  
**Depends on:** WHISP-004, WHISP-005

## Objective
Add authenticated one-to-one voice calls.

## Implementation subtasks
- [ ] Add invite/accept/reject state machine, microphone permission and audio track handling.
- [ ] Integrate STUN/TURN config and temporary relay credentials; use relay-only default.
- [ ] Implement mute, hangup, timeouts and resource cleanup.

## Acceptance criteria
- [ ] Two verified browsers can place and receive audio calls.
- [ ] Permission denial, rejection and disconnect handled gracefully.
- [ ] Microphone tracks stop on hangup; no recording or call history.
- [ ] Relay-only mode does not silently downgrade.

## Deliverables
Audio UI, call state machine, relay credential endpoint, browser tests.

## Definition of done
- [ ] Acceptance criteria checked with evidence.
- [ ] Relevant tests pass; no secrets or user activity persisted.
- [ ] Documentation and known limitations updated.
