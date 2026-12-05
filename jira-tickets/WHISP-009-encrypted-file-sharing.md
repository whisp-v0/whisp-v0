# WHISP-009 — Encrypted file sharing

**Issue type:** Story  
**Priority:** High  
**Status:** To Do  
**Assignee:** Unassigned  
**Depends on:** WHISP-005

## Objective
Transfer encrypted files browser-to-browser without server upload storage.

## Implementation subtasks
- [ ] Select reviewed AEAD file format, fresh key and unique nonces; deliver key over verified channel.
- [ ] Implement metadata authentication, chunking, backpressure, progress, cancellation and 25 MB cap.
- [ ] Verify integrity and reassemble locally; require explicit download, never auto-open.

## Acceptance criteria
- [ ] Transfer a test file and match sender/receiver digest.
- [ ] Tampered chunks, duplicates and oversized files handled safely.
- [ ] Cancel/disconnect clears temporary buffers; no server upload or file records.
- [ ] File keys and plaintext are never sent through signaling.

## Deliverables
File crypto and transfer modules, file UI, integrity and resource-limit tests.

## Definition of done
- [ ] Acceptance criteria checked with evidence.
- [ ] Relevant tests pass; no secrets or user activity persisted.
- [ ] Documentation and known limitations updated.
