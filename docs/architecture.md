# Architecture decisions — POC

## Topology
```mermaid
flowchart LR
  A[Browser A] <-->|Authenticated WebRTC| B[Browser B]
  A <-->|HTTPS / signaling| API[Vercel API + signaling adapter]
  B <-->|HTTPS / signaling| API
  API --> DB[(Neon: accounts only)]
  API <--> SIG[Ephemeral signaling transport]
  A <-->|Optional relay| TURN[Metered STUN/TURN]
  B <-->|Optional relay| TURN
```

- React/Vite/TypeScript frontend. Node 24/TypeScript serverless API using native Request/Response handlers, npm workspaces and root Vercel API entrypoints (WHISP-001).
- Prefer a shared, non-durable signaling transport. Verify Vercel WebSocket support, execution limits and cross-instance delivery first; if unsuitable, use a free managed realtime signaling adapter only if retention controls are acceptable. If no such service is available, demonstrate invite/answer exchange manually as a clearly labeled fallback; do not silently persist signaling in PostgreSQL.
- WebRTC Data Channels carry chat and files; WebRTC media carries voice/video. Four-participant mesh conference (six peer connections). No SFU initially.
- Metered STUN/TURN is conditional on current free quotas; request temporary credentials through an authenticated API where supported. TURN-only default, no silent downgrade. Direct P2P is explicit opt-in with peer IP disclosure warning.
- PostgreSQL retains account UUID, normalized username, Argon2id password hash, WAK verifier, credential version and identity public key(s) only. No communication tables.
- Serverless sessions: short-lived signed tokens in secure HttpOnly cookies; check account credential version on protected requests. Logout-all/key rotation increments version; current-session logout clears cookie and closes associated live connection. For immediate per-session revocation across instances use shared volatile revocation state or explicitly document bounded token expiry. Signaling authorization must be rechecked on expiry/version changes.
- Browser RAM holds temporary chat and conference state. Identity private keys may persist locally under an explicit client-only storage policy; never upload them. Document consequences of browser reset. No offline delivery in the POC.
- Authentication: generate 32 random bytes with CSPRNG, Base64URL encode, store SHA-256 verifier (constant-time comparison); display once. Hash passwords with Argon2id. Reauthenticate for rotation; stage new verifier only in volatile state or use signed expiring confirmation; atomically update verifier/version with compare-and-swap. Never retain raw secrets.
- Peer identity verification: use a reviewed protocol/implementation where possible. Bind identity keys to WebRTC peer connection fingerprints and verify out of band for first contact; never equate TLS or server-provided keys alone with authenticated end-to-end security. File encryption uses reviewed AEAD construction with unique nonces and authenticated metadata; key exchange uses the authenticated channel, separate from WAK.
- Limits: proposed 25 MB file size, four conference users, 2–4 demo browsers, 10–50 connection test target. Set actual limits after measuring free quotas. Reject new relay allocations when exhausted, not silent P2P downgrade.

## Data boundary
Persistent server data: accounts only. Transient: live sessions/signaling/room membership/rate limits/packet buffers. Provider operational metadata may be retained outside WHISP's control. Client data may survive downloads or local key storage. No claim of guaranteed anonymity.
