import { randomUUID } from 'node:crypto';
import type { Accounts, Account } from './accounts.js';
import { credentials, signup, verifier, newWak, hashPassword, verifyPassword, equal, session, readSession, Limits } from './security.js';
import { pendingRenewal, readRenewal, renewalConfirmation } from './renewal.js';
interface Options { accounts: () => Accounts; secret: string; origin: string; local?: boolean; now?: () => number; limits?: Limits }
const baseHeaders = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };
export function createAuthHandler(options: Options) {
  const limits = options.limits ?? new Limits();
  let dummy: Promise<string> | undefined;
  const cookieName = options.local ? 'whisp_session' : '__Host-whisp_session';
  const cookie = (value: string, age: number) => `${cookieName}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${options.local ? '' : '; Secure'}`;
  return async (request: Request): Promise<Response> => {
    const reply = (status: number, body: unknown, setCookie?: string) => Response.json(body, { status, headers: { ...baseHeaders, ...(setCookie ? { 'Set-Cookie': setCookie } : {}) } });
    const action = new URL(request.url).pathname.split('/').pop();
    if (!['signup', 'login', 'session', 'logout', 'delete', 'renew', 'renew-confirm'].includes(action ?? '')) return reply(404, { error: 'Not found' });
    if (request.method !== (action === 'session' ? 'GET' : 'POST')) return reply(405, { error: 'Method not allowed' });
    if (request.method === 'POST' && request.headers.get('origin') !== options.origin) return reply(403, { error: 'Forbidden' });
    if (options.secret.length < 43) return reply(503, { error: 'Authentication unavailable' });
    const now = (options.now ?? Date.now)();
    if (!limits.enter(now)) return reply(429, { error: 'Try again later' });
    try {
      const accounts = options.accounts();
      let account: Account | undefined;
      let sessionToken = '';
      if (action === 'session' || action === 'logout' || action === 'delete' || action === 'renew' || action === 'renew-confirm') {
        const token = request.headers.get('cookie')?.split(';').map(x => x.trim()).find(x => x.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1) ?? '';
        sessionToken = token;
        const data = readSession(token, options.secret, now);
        if (data) account = await accounts.byId(data.id);
        if (!account || account.credential_version !== data?.version) return reply(401, { error: 'Authentication required' }, cookie('', 0));
        if (action === 'session') return reply(200, { username: account.username });
        if (action === 'logout') {
          await accounts.revoke(account.id, account.credential_version);
          return reply(200, { ok: true }, cookie('', 0));
        }
      }
      if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415, { error: 'JSON required' });
      // Bound bytes while streaming, including bodies without Content-Length.
      const reader = request.body?.getReader();
      if (!reader) return reply(400, { error: 'Invalid input' });
      let text = ''; let size = 0;
      const decoder = new TextDecoder();
      const deadline = Date.now() + 3000;
      while (true) {
        const { value, done } = await readBeforeDeadline(reader, deadline);
        if (done) break;
        size += value.byteLength;
        if (size > 4096) { await reader.cancel(); return reply(413, { error: 'Request too large' }); }
        text += decoder.decode(value, { stream: true });
      }
      text += decoder.decode();
      let body: unknown;
      try { body = JSON.parse(text); } catch { return reply(400, { error: 'Invalid input' }); }
      if (action === 'signup') {
        const parsed = signup.safeParse(body);
        if (!parsed.success) return reply(400, { error: 'Use a 3–32 character username (letters, digits, underscore), a 12–128 character password and matching confirmation.' });
        const wak = newWak();
        const created = await accounts.create({ id: randomUUID(), username: parsed.data.username, password_hash: await hashPassword(parsed.data.password), wak_verifier: verifier(wak), credential_version: 1 });
        return created ? reply(201, { wak }) : reply(409, { error: 'Account could not be created' });
      }
      if (action === 'renew-confirm') {
        const parsed = renewalConfirmation.safeParse(body);
        if (!parsed.success || !account) return reply(400, { error: 'Invalid renewal confirmation' });
        const pending = readRenewal(parsed.data.token, options.secret, (options.now ?? Date.now)());
        if (!pending || pending.id !== account.id || pending.version !== account.credential_version ||
            !equal(pending.sessionDigest, verifier(sessionToken)) || !equal(pending.wakVerifier, verifier(parsed.data.wak))) {
          return reply(409, { error: 'Renewal expired or invalid. Start again with your current key.' });
        }
        if (!await accounts.rotate(account.id, pending.version, account.wak_verifier, pending.wakVerifier)) {
          return reply(409, { error: 'Credentials changed. Sign in again.' });
        }
        return reply(200, { ok: true }, cookie('', 0));
      }
      const parsed = credentials.safeParse(body);
      if (!parsed.success) return reply(401, { error: 'Invalid credentials' });
      const found = await accounts.find(parsed.data.username);
      if (!found) dummy ??= hashPassword(newWak());
      const passwordHash = found ? found.password_hash : await (dummy ??= hashPassword(newWak()));
      const validPassword = await verifyPassword(passwordHash, parsed.data.password);
      const validWak = equal(found?.wak_verifier ?? '0'.repeat(64), verifier(parsed.data.wak));
      if (!found || !validPassword || !validWak) return reply(401, { error: 'Invalid credentials' });
      if (action === 'renew') {
        if (!account || found.id !== account.id || found.credential_version !== account.credential_version) return reply(401, { error: 'Invalid credentials' });
        const wak = newWak();
        const issued = (options.now ?? Date.now)();
        return reply(200, { wak, token: pendingRenewal(found.id, found.credential_version, sessionToken, wak, options.secret, issued), expiresIn: 120 });
      }
      if (action === 'delete') {
        if (found.id !== account?.id || found.credential_version !== account.credential_version) return reply(401, { error: 'Invalid credentials' });
        if (!await accounts.delete(found.id, found.credential_version)) return reply(401, { error: 'Invalid credentials' });
        return reply(200, { ok: true }, cookie('', 0));
      }
      return reply(200, { username: found.username }, cookie(session(found.id, found.credential_version, options.secret, now), 300));
    } catch { return reply(503, { error: 'Authentication unavailable' }); }
    finally { limits.leave(); }
  };
}

async function readBeforeDeadline(reader: ReadableStreamDefaultReader<Uint8Array>, deadline: number): Promise<ReadableStreamReadResult<Uint8Array>> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([reader.read(), new Promise<never>((_, reject) => {
      timer = setTimeout(() => { reject(new Error('Body timeout')); void reader.cancel().catch(() => {}); }, Math.max(0, deadline - Date.now()));
    })]);
  } finally { clearTimeout(timer); }
}
