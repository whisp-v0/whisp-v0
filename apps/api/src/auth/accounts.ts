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
    async find(username) { return (await sql`SELECT * FROM public.whisp_account_find(${username})`)[0] as Account | undefined; },
    async byId(id) { return (await sql`SELECT * FROM public.whisp_account_by_id(${id}::uuid)`)[0] as Account | undefined; },
    async create(a) { return (await sql`SELECT public.whisp_account_create(${a.id}::uuid, ${a.username}, ${a.password_hash}, ${a.wak_verifier}, ${a.credential_version}::integer) AS ok`)[0]?.ok === true; },
    async rotate(id, version, previousVerifier, nextVerifier) { return (await sql`SELECT public.whisp_account_rotate(${id}::uuid, ${version}::integer, ${previousVerifier}, ${nextVerifier}) AS ok`)[0]?.ok === true; },
    async revoke(id, version) { return (await sql`SELECT public.whisp_account_revoke(${id}::uuid, ${version}::integer) AS ok`)[0]?.ok === true; },
    async delete(id, version) { return (await sql`SELECT public.whisp_account_delete(${id}::uuid, ${version}::integer) AS ok`)[0]?.ok === true; },
  };
}
