# WHISP-011 — Performance benchmarking

**Issue type:** Task  
**Priority:** Medium  
**Status:** To Do  
**Assignee:** Unassigned  
**Depends on:** WHISP-010

## Objective
Measure POC capacity without exceeding free quotas.

## Implementation subtasks
- [ ] Define representative traffic and authorized test targets; use synthetic accounts.
- [ ] Measure 2–4 real browsers and progressively 10–50 connected clients as permitted, including reconnect and small file transfers.
- [ ] Record aggregate latency, throughput, errors, resource/relay usage and stop thresholds.

## Acceptance criteria
- [ ] Repeatable test scripts and actual measured results documented.
- [ ] No provider quota exceeded or paid resource activated.
- [ ] Bottlenecks and safe demo concurrency stated; no unverified 10,000-user claim.
- [ ] Resource failure degrades safely without exposing peer IPs.

## Deliverables
Load scripts, aggregate benchmark report, capacity limits.

## Definition of done
- [ ] Acceptance criteria checked with evidence.
- [ ] Relevant tests pass; no secrets or user activity persisted.
- [ ] Documentation and known limitations updated.
