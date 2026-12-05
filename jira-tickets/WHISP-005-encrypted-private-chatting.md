# WHISP-005 — Encrypted private chatting

**Issue type:** Story  
**Priority:** Highest  
**Status:** To Do  
**Assignee:** Unassigned  
**Depends on:** WHISP-004

## Objective
Provide one-to-one authenticated encrypted chat via WebRTC Data Channel.

## Implementation subtasks
- [ ] Select reviewed crypto/protocol approach; bind peer identity to WebRTC fingerprints and verify first contact out of band.
- [ ] Build data-channel lifecycle, bounded chat frames, ACKs, typing and UI.
- [ ] Retain chat only in browser RAM; handle offline peers and teardown.

## Acceptance criteria
- [ ] Two verified peers exchange text; no plaintext sent through signaling.
- [ ] Unexpected peer key changes warn/block; tampering and invalid frames rejected.
- [ ] Reload/session end clears chat history; offline messages not queued on server.
- [ ] Peer IP privacy choice honored; if TURN unavailable, privacy mode fails closed.

## Deliverables
Crypto and WebRTC client modules, chat UI, protocol and security tests.

## Definition of done
- [ ] Acceptance criteria checked with evidence.
- [ ] Relevant tests pass; no secrets or user activity persisted.
- [ ] Documentation and known limitations updated.
