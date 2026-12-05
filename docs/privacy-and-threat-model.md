# Privacy and threat model

## Assets and trust boundaries
- Passwords, WAKs, session tokens and private identity keys are secrets.
- Message plaintext, files, microphone/camera data are available only to communicating endpoints under the intended design.
- Vercel, Neon, signaling provider and TURN provider are external trust boundaries. Verify their retention, logs and quotas before public use.

## Threats and controls
- Credential stuffing / enumeration: Argon2id, generic errors, shared transient rate limits, bounded hash concurrency.
- Stolen WAK: reauthentication and rotation; old verifier and sessions invalidated according to documented session policy.
- Signaling impersonation / MITM: authenticated peer fingerprints, out-of-band first contact verification, reject unexpected key change, authenticated signaling envelopes.
- Replay / tampering: protocol IDs, nonces, AEAD authentication, bounded input sizes and state transitions.
- IP exposure: relay-only default; test ICE candidates; relay/provider sees source IP. P2P opt-in only.
- Malicious peers / files: explicit invitations, block/disconnect locally, size limits, never auto-open received files or render untrusted HTML.
- XSS / supply chain: strict CSP, no unsafe HTML, reviewed dependencies; compromised delivered JavaScript can still expose secrets.
- Abuse / cost: authenticated relay credentials, bounded queues, aggregate usage monitoring, quotas and fail-closed behavior.

## Retention rules
Never intentionally persist messages, files, calls, rooms, login history, source IPs or per-user activity in WHISP-managed storage/logs. Disable optional request/body logging and scrub errors. Provider-level platform logs may still exist. No conventional account recovery by default; lost password/WAK may mean account loss. Recipients can retain content or record screens; no guarantee of deletion from another endpoint.
