import { readdir, readFile } from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';
import { databaseUrl } from '../apps/api/src/config/env.js';
// Migration ledger contains deployment metadata only, never user activity.
async function migrate() {
  const sql = neon(databaseUrl());
  await sql`CREATE TABLE IF NOT EXISTS whisp_schema_migrations (name text PRIMARY KEY)`;
  const directory = new URL('../apps/api/prisma/migrations/', import.meta.url);
  for (const name of (await readdir(directory)).filter(name => name.endsWith('.sql')).sort()) {
    const applied = await sql`SELECT name FROM whisp_schema_migrations WHERE name = ${name}`;
    if (applied.length) continue;
    const migration = await readFile(new URL(name, directory), 'utf8');
    await sql.transaction([sql.query(migration), sql`INSERT INTO whisp_schema_migrations (name) VALUES (${name})`]);
    console.info(`Applied ${name}`);
  }
}
migrate().catch(() => { console.error('Migration failed. Check server configuration and database availability.'); process.exitCode = 1; });
