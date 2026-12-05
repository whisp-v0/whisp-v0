# Vercel setup

## Preview deployment

1. Use a personal Vercel account eligible for Hobby (personal, noncommercial use). Import this repository with **root directory `.`**, Node **24.x**, and framework **Vite**. `vercel.json` supplies `npm ci`, `npm run build`, and output `apps/web/dist`. Keep `api/` at repository root so both API functions are deployed.
2. Create a dedicated Neon preview branch. Add its pooled `DATABASE_URL` under Vercel project environment variables scoped to **Preview**. Keep production credentials separate; do not expose them to untrusted fork previews. Never add any server secret as `VITE_*`. Builds need no database URL.
3. Deploy a branch through Vercel's Git integration. Branch updates produce HTTPS previews. Alternatively, use the Vercel CLI after signing in: `vercel link`, `vercel env add DATABASE_URL preview`, then `vercel` from repository root. Do not use `--prod` for the preview check.
4. Run migrations explicitly against that branch using the root README instructions. Do not run them inside every preview build.
5. Open the HTTPS preview and click **Check API health**. Verify `/api/health` returns 200 JSON, `/api/ready` returns 200 with Neon configured, and POST returns 405. With deployment protection enabled, authenticate in the browser or use the provider's approved bypass for CLI checks. Confirm an unknown `/api/...` path returns 404 rather than frontend HTML.
6. Record preview URL, date and result in `docs/verification.md`. Inspect function logs for credential leakage and browser network/assets for server secrets. Test readiness failure only on a disposable preview with an invalid URL; expect generic 503.

## Eligibility, quotas and safeguards

Reviewed 2026-12-05 against [Hobby plan](https://vercel.com/docs/plans/hobby), [Node support](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), [runtime logs](https://vercel.com/docs/logs/runtime) and [spend management](https://vercel.com/docs/spend-management). Recheck in the account before launch; documentation cannot establish personal eligibility or configure account settings.

Hobby includes 100 GB fast data transfer, 10 GB fast origin transfer, 1 million function invocations, 4 active CPU hours and 360 GB-hours provisioned memory. Other limits apply; exhaustion can restrict service. Runtime logs on Hobby are retained for one hour (up to 4,000 rows); this is not a promise about all provider security, billing or backup metadata.

Stay on Hobby with no paid add-ons, analytics, log drains or automated load tests. Review usage before/after demos and pause the project if close to limits. The repository caps each function at ten seconds, does not poll database readiness, and enables no optional telemetry. Hobby does not offer configurable Spend Management; if moving to Pro, configure notifications and automatic project pausing at an explicitly approved hard spend limit first. These account controls remain unconfigured until an owner applies them.

WHISP-001 uses short HTTP requests only. WebSocket/signaling hosting and its retention constraints must be evaluated in WHISP-004. CSP allows same-origin scripts, styles and fetches; future media/signaling features will need a reviewed policy update.
