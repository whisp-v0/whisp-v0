# WHISP JIRA-style development backlog

Local Markdown issue specifications. Create matching issues in your Jira project manually if desired; no Atlassian issues have been created. All are To Do. Dependency links below use proposed issue keys, not assigned Jira IDs. Tickets 008 and 009 may proceed independently after their prerequisites; security controls are implemented throughout, with final audit in 010.

| Issue | Title | Type | Depends on |
|---|---|---|---|
| WHISP-001 | Project initialization and Vercel deployment | Story | — |
| WHISP-002 | Anonymous authentication | Story | 001 |
| WHISP-003 | WHISP Key generation and renewal | Story | 002 |
| WHISP-004 | WebSocket signaling and presence | Story | 002, 003 |
| WHISP-005 | Encrypted private chatting | Story | 004 |
| WHISP-006 | Audio calling | Story | 004, 005 |
| WHISP-007 | Video calling and screen sharing | Story | 006 |
| WHISP-008 | Mesh conferencing | Story | 007 |
| WHISP-009 | Encrypted file sharing | Story | 005 |
| WHISP-010 | Privacy and security testing | Task | 003, 005, 006, 007, 008, 009 |
| WHISP-011 | Performance benchmarking | Task | 010 |
| WHISP-012 | README, architecture documentation and demo | Task | 010, 011 |
