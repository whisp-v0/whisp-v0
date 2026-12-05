import { neon } from '@neondatabase/serverless';
import { databaseUrl } from '../../config/env.js';
export async function checkDatabase(): Promise<void> {
  const sql = neon(databaseUrl(), { fetchOptions: { signal: AbortSignal.timeout(5_000) } });
  await sql`SELECT 1`;
}
