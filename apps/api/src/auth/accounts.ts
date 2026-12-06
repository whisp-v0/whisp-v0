import { neon } from '@neondatabase/serverless';
import { databaseUrl } from '../config/env.js';
export interface Account { id: string; username: string; password_hash: string; wak_verifier: string; credential_version: number }
export interface Accounts {
  find(username: string): Promise<Account | undefined>;
  byId(id: string): Promise<Account | undefined>;
  create(account: Account): Promise<boolean>;
  rotate(id: string, version: number, previousVerifier: string, nextVerifier: string): Promise<boolean>;
  revoke(id: string, version: number): Promise<boolean>;
  delete(id: string, version: number): Promise<boolean>;
}
export function databaseAccounts(): Accounts {
  const sql = neon(databaseUrl(), { fetchOptions: { signal: AbortSignal.timeout(5000) } });
  return {
    async find(username) { return (await sql`SELECT id, username, password_hash, wak_verifier, credential_version FROM accounts WHERE username = ${username}`)[0] as Account | undefined; },
    async byId(id) { return (await sql`SELECT id, username, password_hash, wak_verifier, credential_version FROM accounts WHERE id = ${id}`)[0] as Account | undefined; },
    async create(a) { return (await sql`INSERT INTO accounts (id, username, password_hash, wak_verifier, credential_version) VALUES (${a.id}, ${a.username}, ${a.password_hash}, ${a.wak_verifier}, ${a.credential_version}) ON CONFLICT (username) DO NOTHING RETURNING id`).length === 1; },
    async rotate(id, version, previousVerifier, nextVerifier) { return (await sql`UPDATE accounts SET wak_verifier = ${nextVerifier}, credential_version = credential_version + 1 WHERE id = ${id} AND credential_version = ${version} AND wak_verifier = ${previousVerifier} RETURNING id`).length === 1; },
    async revoke(id, version) { return (await sql`UPDATE accounts SET credential_version = credential_version + 1 WHERE id = ${id} AND credential_version = ${version} RETURNING id`).length === 1; },
    async delete(id, version) { return (await sql`DELETE FROM accounts WHERE id = ${id} AND credential_version = ${version} RETURNING id`).length === 1; },
  };
}
