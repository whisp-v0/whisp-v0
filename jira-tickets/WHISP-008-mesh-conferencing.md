# WHISP-008 — Mesh conferencing

**Issue type:** Story  
**Priority:** Medium  
**Status:** To Do  
**Assignee:** Unassigned  
**Depends on:** WHISP-007

## Objective
Support a temporary invite-only four-person conference.

## Implementation subtasks
- [ ] Generate unpredictable room IDs and authorize membership using volatile state.
- [ ] Maintain one verified peer connection per pair; handle join/leave and simultaneous negotiation.
- [ ] Enforce room cap and media cleanup; apply relay/bandwidth limits.

## Acceptance criteria
- [ ] Four users can join one room with six pairwise connections.
- [ ] Fifth participant and unauthorized joins rejected.
- [ ] Leaving releases connections; final departure removes room state.
- [ ] No persistent room or conference history.

## Deliverables
Conference manager, room UI, four-browser test scenario.

## Definition of done
- [ ] Acceptance criteria checked with evidence.
- [ ] Relevant tests pass; no secrets or user activity persisted.
- [ ] Documentation and known limitations updated.
