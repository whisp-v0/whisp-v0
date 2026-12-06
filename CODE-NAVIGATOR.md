# WHISP code navigator

Start with one feature and follow its data. You do not need to understand every framework or file before making a small change.

This guide describes the current scaffold and WHISP-002 authentication and WHISP-003 key renewal implementation. Chat, calls and file sharing are future tickets; their ticket descriptions are plans, not existing features.

## 1. Understand the three main parts

| Part | What it does | Where to look |
| --- | --- | --- |
| Frontend | Shows forms and handles browser interactions using React | `apps/web/` |
| Backend | Receives HTTP requests, validates credentials and authorizes actions using Node.js | `apps/api/src/` |
| Database | Stores account records in Neon PostgreSQL | `apps/api/prisma/migrations/` defines the tables |

TypeScript adds type checking to JavaScript in both apps. Vite runs the frontend development server and builds the browser app. Vercel hosts the deployed frontend and API entrypoints. npm workspaces let these apps share one repository and dependency lockfile.

## 2. Read these files in this order

1. [README.md](README.md): how to run the project and its commands.
2. [Authentication guide](docs/authentication.md): what authentication does and its current limitations.
3. [main.tsx](apps/web/src/main.tsx): the page, form fields and requests sent by the browser. Begin with the JSX returned by `App`, then read `submit`.
4. [dev.ts](apps/api/src/dev.ts): where local HTTP requests enter the backend.
5. [auth/index.ts](apps/api/src/auth/index.ts): authentication configuration and the local-demo guard.
6. [auth/handler.ts](apps/api/src/auth/handler.ts): how each authentication action is processed.
7. [auth/security.ts](apps/api/src/auth/security.ts): input schemas, password hashing, WAK generation, signed sessions and resource limits.
8. [auth/accounts.ts](apps/api/src/auth/accounts.ts): database queries used by the handler.
9. [002_accounts.sql](apps/api/prisma/migrations/002_accounts.sql): the account columns and database constraints.
10. [auth.test.ts](tests/unit/auth.test.ts): examples of requests and expected responses.

Read the [architecture](docs/architecture.md) and [privacy model](docs/privacy-and-threat-model.md) before changing authentication or data storage.

## 3. Trace one feature: signing in

Follow this path with the files open side by side:

```text
Browser: user submits the sign-in form
  apps/web/src/main.tsx → submit('login')
    fetch('/api/auth/login', ...)
      ↓
Local development:
  apps/web/vite.config.ts → forwards /api to port 3001
  apps/api/src/dev.ts → routes authentication requests

Vercel entrypoint:
  api/auth/[action].ts → forwards to handleAuth
      ↓
Shared backend path:
  apps/api/src/auth/index.ts → handleAuth
  apps/api/src/auth/handler.ts → validates request and selects login action
      ↓
  auth/accounts.ts → finds the account in PostgreSQL
  auth/security.ts → verifies password and WAK; signs a session
      ↓
HTTP response sets an HttpOnly session cookie
      ↓
main.tsx updates the signed-in screen
```

The local and Vercel entrypoints are alternative ways into the same backend logic. Hosted authentication currently returns 503 until shared transient rate limiting is available. Follow the local setup in the authentication guide to exercise login.

The browser sends the cookie automatically on later requests to the same origin. React does not read the HttpOnly cookie. `GET /api/auth/session` verifies it and checks the account's current credential version in the database.

For signup, follow `submit('signup')` instead: the backend generates a WAK, stores its verifier with the password hash, and returns the raw WAK once. The UI holds that response in `revealed` until dismissed.

## 4. Find the right file for a change

| I want to… | Start here |
| --- | --- |
| Change text, form fields or screen behavior | [main.tsx](apps/web/src/main.tsx) |
| Change colors, spacing or input styling | [main.css](apps/web/src/styles/main.css) |
| Change username/password validation | [security.ts](apps/api/src/auth/security.ts), then update UI hints and tests |
| Understand signup, login, logout or deletion | [handler.ts](apps/api/src/auth/handler.ts) |
| Understand session signing or password hashing | [security.ts](apps/api/src/auth/security.ts) |
| Change an account query | [accounts.ts](apps/api/src/auth/accounts.ts) |
| Understand account table structure | [002_accounts.sql](apps/api/prisma/migrations/002_accounts.sql) |
| Understand database URL validation | [env.ts](apps/api/src/config/env.ts) |
| Understand health/readiness endpoints | [health.ts](apps/api/src/health.ts) |
| Understand deployment routing/security headers | [vercel.json](vercel.json) and [api/](api/) |
| Find expected behavior and edge cases | [auth tests](tests/unit/auth.test.ts), [health tests](tests/unit/health.test.ts) |
| Find what a ticket requires | [jira-tickets/](jira-tickets/) |
| Find what has actually been verified | [verification.md](docs/verification.md) |

Despite the directory name `prisma`, this scaffold uses SQL migrations and the Neon driver directly. It does not currently use Prisma ORM. [scripts/migrate.ts](scripts/migrate.ts) applies SQL files and records which filenames were applied. Add a new migration for future schema changes rather than editing a migration already applied to a database.

## 5. Useful navigation habits

In your editor, use its **Quick Open** command to open a filename, **Go to Definition** on a function to find its implementation, and **Find All References** to see where it is used. Workspace text search helps when you only know a label such as `Invalid credentials` or a URL such as `/api/auth/session`.

From a terminal at the repository root:

```sh
# Find files related to authentication
rg --files apps api tests | rg 'auth|accounts'

# Find where a function is defined and called
rg -n 'createAuthHandler|handleAuth' apps api tests

# Find the browser request and UI handling
rg -n 'fetch|submit|setUser' apps/web/src/main.tsx

# Find the SQL touching the account table
rg -n 'SELECT|INSERT|UPDATE|DELETE' apps/api/src/auth/accounts.ts

# Review your own changes
 git diff
```

If `rg` is unavailable, use your editor's workspace search.

When reading a function, ask: **What input enters it? What checks happen? What state or database record changes? What response comes back?** Then read the test for that behavior.

## 6. Run and check a small change

Use the repository's Node 24.x and npm 11.x versions. From the root:

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. Vite serves the UI on port 5173; the local API listens on port 3001. Authentication also requires the server-only environment settings and a migrated development database described in [authentication.md](docs/authentication.md). The health endpoint works without a database.

After your edit:

```sh
npm run lint       # Find lint violations
npm run typecheck  # Check TypeScript types
npm test           # Run automated unit/handler tests
npm run build      # Typecheck and build the frontend
```

`npm run check` combines lint, tests and build. The SQL integration file in `tests/integration/` is a separate manual check; `npm test` does not run it. Passing automated tests does not prove browser behavior or live database connectivity.

For your first practice change, adjust a heading in `main.tsx`, confirm it updates in the browser, and inspect `git diff`. For a behavior change, find the relevant test first, update the behavior and test together, then run the checks.

## 7. Files you usually do not edit directly

- `node_modules/`: installed dependencies; npm manages this directory.
- `apps/web/dist/`: generated frontend build output.
- `package-lock.json`: npm updates this when dependencies change.
- `.env`: local secrets; keep them out of Git, screenshots and browser code. Use `.env.example` for placeholders.

Never put database credentials or the session secret in a `VITE_` variable: those variables can be included in the browser bundle. Keep database access in the backend, and do not log passwords, WAKs or cookies while debugging.


## Follow key renewal (WHISP-003)

Start in [Renewal.tsx](apps/web/src/Renewal.tsx), the component shown to signed-in users by `main.tsx`. It sends the current credentials to `/api/auth/renew`, shows the generated replacement once, and sends `/api/auth/renew-confirm` only after the user confirms saving it.

Follow those actions in [handler.ts](apps/api/src/auth/handler.ts). [renewal.ts](apps/api/src/auth/renewal.ts) signs and checks the expiring confirmation token; it contains a verifier, never the raw key. [accounts.ts](apps/api/src/auth/accounts.ts) uses `rotate` to update the verifier and increment the credential version in one conditional SQL statement. That version prevents two renewals from overwriting one another and invalidates old session cookies.

Search for `renewal` or `racing confirmations` in [auth.test.ts](tests/unit/auth.test.ts) to see examples of success, expiry, tampering and concurrent requests. Read the WHISP-003 section of [authentication.md](docs/authentication.md) for cancellation, response-loss and revocation semantics.

## Account queries now live in PostgreSQL functions

[accounts.ts](apps/api/src/auth/accounts.ts) is a small adapter: it sends parameters to stored database functions and reads their returned rows or booleans. To see the actual SELECT/INSERT/UPDATE/DELETE logic, open [003_account_functions.sql](apps/api/prisma/migrations/003_account_functions.sql). For example, `rotate` calls `public.whisp_account_rotate`; that function checks the old version/verifier and changes the key atomically.

These are PostgreSQL **functions**, called with `SELECT`; procedures use `CALL` and have different return conventions. Both store reusable logic in the database. Updating a function later requires a new migration, just like changing a table. Tests for the database behavior are in [account-functions.sql](tests/integration/account-functions.sql).
