# Neon setup

1. Create a **Free** Neon project, choose a region near the Vercel function, and leave scale-to-zero enabled. Create a separate preview branch; do not share production credentials with previews. Use the console's PostgreSQL connection dialog to obtain the pooled URL with `sslmode=require`.
2. Store the URL only in ignored root `.env` for local API development and in the Vercel **Preview** server environment. Never use a browser database client or a `VITE_` secret. The adapter validates Neon hostname, credentials, database name and TLS parameter before connecting.
3. From repository root run `npm run db:migrate`, with `.env` pointing at the intended branch. Run one migrator at a time. Migrations are transactional and recorded by filename; retries skip completed files. Do not alter previously applied SQL. The initial migration is a no-op apart from the schema ledger, with no user tables or activity records.
4. Check `/api/ready` once. Missing configuration or database failure returns generic 503 with no URL/error details. `/api/health` does not need Neon. Builds and unit tests do not contact a database.

## Quotas, retention and safeguards

Reviewed 2026-12-05: [Neon pricing](https://neon.com/pricing), [plans and limits](https://neon.com/docs/introduction/plans), [restore history](https://neon.com/docs/introduction/plans#what-is-included-in-the-free-plan). Current Free allowances include 100 CU-hours per project/month, 1 GB Postgres storage per project, and 5 GB public egress per project/month. Plan docs list six hours of instant restore history (up to 1 GB changes) and one day of monitoring history. Free compute suspends after five idle minutes. Restore/monitoring windows are not a blanket deletion guarantee for provider operational metadata.

Keep the organization on Free without a paid upgrade. Confirm plan, compute size and usage in the console before each demo; remove unused preview branches and avoid continuous readiness polling. Compute/egress exhaustion suspends compute until reset or upgrade; storage exhaustion blocks writes. Do not silently upgrade to recover service. Enable available usage notifications; paid-plan notifications alone are not hard spending caps.

No account settings or retention controls have been applied from this repository. Before public use, inspect provider logs, backups, snapshots and deletion policies. Do not enable SQL/request logging containing credentials, messages or activity. No application data is inserted by readiness checks. The application credential stays server-side, but Neon Free is not a private network/IP-allowlist deployment.
