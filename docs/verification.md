# Verification and demo checklist

- [ ] Create accounts in separate browser profiles; show WAK once, then login.
- [ ] Reject invalid credentials, rotate key, verify old key rejected and previous sessions revoked per policy.
- [ ] Find a peer, accept invitation, verify identity and exchange encrypted text.
- [ ] Place audio and video calls, toggle mute/camera and hang up.
- [ ] Join a four-person conference; leave and release tracks.
- [ ] Transfer a file; compare sender/receiver digest; reject tampering and oversize files.
- [ ] Test relay-only ICE candidates; no automatic direct fallback.
- [ ] Disconnect/reconnect signaling; no durable replay or offline queue.
- [ ] Inspect DB schema, app logs, telemetry and provider settings; document exceptions.
- [ ] Test 2–4 browsers, then 10–50 simulated connections within provider limits; capture only aggregate metrics.
- [ ] Record actual quotas, measured capacity, deployment URL and remaining risks.

Use synthetic accounts and files. Do not load test third-party systems without authorization or beyond plan limits. Do not claim production readiness, audited security or 10,000 users without evidence.
