# WHISP-007 — Video calling and screen sharing

**Issue type:** Story  
**Priority:** High  
**Status:** To Do  
**Assignee:** Unassigned  
**Depends on:** WHISP-006

## Objective
Extend voice calls with camera and user-initiated screen sharing.

## Implementation subtasks
- [ ] Add video track negotiation and camera controls; implement screen sharing and track restoration.
- [ ] Use reasonable bitrate/resolution caps and display connection state.
- [ ] Handle permission denial, track ending and renegotiation errors.

## Acceptance criteria
- [ ] Two browsers exchange video and audio; mute/camera toggles work.
- [ ] Screen sharing starts only on explicit consent and stops cleanly.
- [ ] All tracks and connections released after hangup; no recording.
- [ ] Privacy mode and identity verification remain enforced.

## Deliverables
Video call components, screen share controls, integration tests.

## Definition of done
- [ ] Acceptance criteria checked with evidence.
- [ ] Relevant tests pass; no secrets or user activity persisted.
- [ ] Documentation and known limitations updated.
