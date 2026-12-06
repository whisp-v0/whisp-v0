import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Account, Accounts } from '../../apps/api/src/auth/accounts.js';
import { createAuthHandler } from '../../apps/api/src/auth/handler.js';
import { Limits, readSession, session } from '../../apps/api/src/auth/security.js';
import { handleAuth } from '../../apps/api/src/auth/index.js';
function fixture() {
  const rows = new Map<string, Account>();
  const store: Accounts = {
    async find(name) { return [...rows.values()].find(a => a.username === name); },
    async byId(id) { return rows.get(id); },
    async create(a) { if ([...rows.values()].some(x => x.username === a.username)) return false; rows.set(a.id, { ...a }); return true; },
    async rotate(id, version, previousVerifier, nextVerifier) { const a = rows.get(id); if (!a || a.credential_version !== version || a.wak_verifier !== previousVerifier) return false; a.wak_verifier = nextVerifier; a.credential_version++; return true; },
    async revoke(id, version) { const a = rows.get(id); if (!a || a.credential_version !== version) return false; a.credential_version++; return true; },
    async delete(id, version) { const a = rows.get(id); return a?.credential_version === version && rows.delete(id); },
  };
  let now = 1_000_000;
  const handle = createAuthHandler({ accounts: () => store, secret: 'x'.repeat(43), origin: 'http://localhost', local: true, now: () => now });
  const call = (action: string, body?: unknown, cookie = '', origin = 'http://localhost') => handle(new Request(`http://localhost/api/auth/${action}`, { method: action === 'session' ? 'GET' : 'POST', headers: { origin, cookie, 'Content-Type': 'application/json' }, ...(action === 'session' ? {} : { body: JSON.stringify(body) }) }));
  return { rows, call, handle, advance: (milliseconds = 301_000) => { now += milliseconds; } };
}
const input = { username: ' Alice_1 ', password: 'synthetic-password', confirmation: 'synthetic-password' };
test('signup, login, protected session, logout-all, fresh deletion and revocation', async () => {
  const f = fixture();
  assert.equal((await f.call('session')).status, 401);
  const signup = await f.call('signup', input);
  assert.equal(signup.status, 201);
  const { wak } = await signup.json();
  assert.match(wak, /^[A-Za-z0-9_-]{43}$/);
  const row = [...f.rows.values()][0];
  assert.equal(row.username, 'alice_1');
  assert.match(row.password_hash, /^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
  assert.equal(row.wak_verifier.length, 64);
  assert.ok(!JSON.stringify(row).includes(input.password));
  assert.ok(!JSON.stringify(row).includes(wak));
  assert.equal((await f.call('signup', input)).status, 409);
  const credentials = { username: input.username, password: input.password, wak };
  for (const invalid of [{ ...credentials, password: 'incorrect-password' }, { ...credentials, wak: 'z'.repeat(43) }, { ...credentials, username: 'missing' }, { username: 'alice_1', password: input.password }]) {
    const result = await f.call('login', invalid);
    assert.equal(result.status, 401); assert.deepEqual(await result.json(), { error: 'Invalid credentials' });
  }
  const login = await f.call('login', credentials);
  assert.equal(login.status, 200);
  assert.equal((await login.json()).wak, undefined);
  const cookie = login.headers.get('set-cookie')!.split(';')[0];
  assert.match(login.headers.get('set-cookie')!, /HttpOnly; SameSite=Strict; Max-Age=300/);
  assert.equal((await f.call('session', undefined, cookie)).status, 200);
  assert.equal((await f.call('delete', { ...credentials, wak: 'z'.repeat(43) }, cookie)).status, 401);
  assert.equal(f.rows.size, 1);
  assert.equal((await f.call('logout', {}, cookie)).status, 200);
  assert.equal((await f.call('session', undefined, cookie)).status, 401);
  const second = await f.call('login', credentials);
  const secondCookie = second.headers.get('set-cookie')!.split(';')[0];
  assert.equal((await f.call('delete', credentials, secondCookie)).status, 200);
  assert.equal(f.rows.size, 0);
  assert.equal((await f.call('session', undefined, secondCookie)).status, 401);
});
test('input, origin, size, expiry and unavailable database fail safely', async () => {
  const f = fixture();
  assert.equal((await f.call('signup', { ...input, confirmation: 'mismatch' })).status, 400);
  assert.equal((await f.call('signup', { ...input, email: 'not-permitted' })).status, 400);
  assert.equal((await f.call('signup', input, '', 'https://attacker.example')).status, 403);
  assert.equal((await f.call('signup', { ...input, password: 'x'.repeat(5000) })).status, 413);
  const { wak } = await (await f.call('signup', input)).json();
  const login = await f.call('login', { username: input.username, password: input.password, wak });
  const cookie = login.headers.get('set-cookie')!.split(';')[0];
  f.advance();
  assert.equal((await f.call('session', undefined, cookie)).status, 401);
  const handle = createAuthHandler({ accounts: () => { throw Error('private database diagnostic'); }, secret: 'x'.repeat(43), origin: 'http://localhost' });
  const response = await handle(new Request('http://localhost/api/auth/session'));
  assert.equal(response.status, 503);
  assert.ok(!(await response.text()).includes('private'));
});
test('limiter bounds concurrency and resets only rate window', () => {
  const limit = new Limits();
  assert.ok(limit.enter(100_000)); assert.ok(limit.enter(100_000)); assert.ok(!limit.enter(100_000));
  limit.leave(); limit.leave();
  for (let i = 0; i < 18; i++) { assert.ok(limit.enter(100_000)); limit.leave(); }
  assert.ok(!limit.enter(100_000)); assert.ok(limit.enter(160_000)); limit.leave();
});
test('signed sessions reject tampering, wrong keys and expiry', () => {
  const key = 'x'.repeat(43); const token = session('00000000-0000-4000-8000-000000000001', 1, key, 1000);
  assert.ok(readSession(token, key, 1000));
  assert.equal(readSession(token + 'x', key, 1000), undefined);
  assert.equal(readSession(token, 'y'.repeat(43), 1000), undefined);
  assert.equal(readSession(token, key, 301000), undefined);
});
test('unconfigured hosted auth fails closed', async () => {
  assert.equal((await handleAuth(new Request('http://localhost/api/auth/session'))).status, 503);
});
test('stalled body is cancelled and releases an authentication slot', async () => {
  let cancelled = false;
  const handle = createAuthHandler({ accounts: () => ({}) as Accounts, secret: 'x'.repeat(43), origin: 'http://localhost' });
  const stream = new ReadableStream<Uint8Array>({ cancel() { cancelled = true; } });
  const request = new Request('http://localhost/api/auth/signup', { method: 'POST', headers: { origin: 'http://localhost', 'Content-Type': 'application/json' }, body: stream, duplex: 'half' } as RequestInit);
  const response = await handle(request);
  assert.equal(response.status, 503);
  assert.ok(cancelled);
  assert.equal((await handle(new Request('http://localhost/api/auth/signup', { method: 'POST', headers: { origin: 'http://localhost' } }))).status, 415);
});
async function signedIn() {
  const f = fixture();
  const { wak } = await (await f.call('signup', input)).json();
  const credentials = { username: input.username, password: input.password, wak };
  const login = await f.call('login', credentials);
  const cookie = login.headers.get('set-cookie')!.split(';')[0];
  return { ...f, credentials, cookie };
}
test('renewal requires fresh credentials, explicit receipt and generated key; commit revokes sessions', async () => {
  const f = await signedIn();
  assert.equal((await f.call('renew', f.credentials)).status, 401);
  assert.equal((await f.call('renew', { ...f.credentials, password: 'wrong-password' }, f.cookie)).status, 401);
  assert.equal((await f.call('renew', { ...f.credentials, wak: 'z'.repeat(43) }, f.cookie)).status, 401);
  assert.equal((await f.call('renew', { ...f.credentials, nextWak: 'z'.repeat(43) }, f.cookie)).status, 401);
  const response = await f.call('renew', f.credentials, f.cookie);
  assert.equal(response.status, 200);
  const pending = await response.json();
  assert.match(pending.wak, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(pending.wak, f.credentials.wak);
  const payload = Buffer.from(pending.token.split('.')[0], 'base64url').toString();
  assert.ok(!payload.includes(pending.wak));
  assert.ok(!JSON.stringify([...f.rows.values()]).includes(pending.wak));
  const original = { ...[...f.rows.values()][0] };
  const confirmation = { token: pending.token, wak: pending.wak, saved: true };
  assert.equal((await f.call('renew-confirm', { ...confirmation, saved: false }, f.cookie)).status, 400);
  assert.equal((await f.call('renew-confirm', { ...confirmation, wak: 'z'.repeat(43) }, f.cookie)).status, 409);
  assert.equal((await f.call('renew-confirm', { ...confirmation, token: pending.token + 'x' }, f.cookie)).status, 409);
  assert.equal((await f.call('login', f.credentials)).status, 200); // Before confirmation old key still works.
  const committed = await f.call('renew-confirm', confirmation, f.cookie);
  assert.equal(committed.status, 200);
  assert.deepEqual(await committed.json(), { ok: true });
  assert.match(committed.headers.get('set-cookie')!, /Max-Age=0/);
  const updated = [...f.rows.values()][0];
  assert.equal(updated.credential_version, original.credential_version + 1);
  assert.equal(updated.password_hash, original.password_hash);
  assert.equal(updated.id, original.id);
  assert.equal((await f.call('session', undefined, f.cookie)).status, 401);
  assert.equal((await f.call('renew-confirm', confirmation, f.cookie)).status, 401);
  assert.equal((await f.call('login', f.credentials)).status, 401);
  assert.equal((await f.call('login', { ...f.credentials, wak: pending.wak })).status, 200);
});
test('abandoned and expired renewal preserve old key; tokens cannot cross sessions', async () => {
  const f = await signedIn();
  const pending = await (await f.call('renew', f.credentials, f.cookie)).json();
  // A distinct signed session for the same account cannot confirm this token.
  const row = [...f.rows.values()][0];
  const otherCookie = `whisp_session=${session(row.id, row.credential_version, 'x'.repeat(43), 999_999)}`;
  assert.equal((await f.call('renew-confirm', { token: pending.token, wak: pending.wak, saved: true }, otherCookie)).status, 409);
  f.advance();
  const login = await f.call('login', f.credentials);
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie')!.split(';')[0];
  assert.equal((await f.call('renew-confirm', { token: pending.token, wak: pending.wak, saved: true }, cookie)).status, 409);
  assert.equal((await f.call('login', { ...f.credentials, wak: pending.wak })).status, 401);
  assert.equal([...f.rows.values()][0].credential_version, 1);
});
test('racing confirmations have exactly one winner', async () => {
  const f = await signedIn();
  const first = await (await f.call('renew', f.credentials, f.cookie)).json();
  const second = await (await f.call('renew', f.credentials, f.cookie)).json();
  const responses = await Promise.all([first, second].map(pending => f.call('renew-confirm', { token: pending.token, wak: pending.wak, saved: true }, f.cookie)));
  assert.deepEqual(responses.map(x => x.status).sort(), [200, 409]);
  const winner = responses[0].status === 200 ? first : second;
  const loser = winner === first ? second : first;
  assert.equal([...f.rows.values()][0].credential_version, 2);
  assert.equal((await f.call('login', { ...f.credentials, wak: winner.wak })).status, 200);
  assert.equal((await f.call('login', { ...f.credentials, wak: loser.wak })).status, 401);
});

test('pending renewal expires before session and logout invalidates pending confirmation', async () => {
  const f = await signedIn();
  const pending = await (await f.call('renew', f.credentials, f.cookie)).json();
  f.advance(120_000);
  assert.equal((await f.call('session', undefined, f.cookie)).status, 200);
  assert.equal((await f.call('renew-confirm', { token: pending.token, wak: pending.wak, saved: true }, f.cookie)).status, 409);
  const fresh = await (await f.call('renew', f.credentials, f.cookie)).json();
  assert.equal((await f.call('logout', {}, f.cookie)).status, 200);
  assert.equal((await f.call('renew-confirm', { token: fresh.token, wak: fresh.wak, saved: true }, f.cookie)).status, 401);
  assert.equal((await f.call('login', f.credentials)).status, 200);
});
