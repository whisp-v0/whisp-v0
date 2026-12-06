import { databaseAccounts } from './accounts.js';
import { createAuthHandler } from './handler.js';
let handler: ReturnType<typeof createAuthHandler> | undefined;
export function handleAuth(request: Request): Promise<Response> {
  // Process-local limits cannot protect a public multi-instance deployment.
  const local = process.env.AUTH_LOCAL_DEMO === 'true' && !process.env.VERCEL && process.env.NODE_ENV !== 'production';
  if (!local) return Promise.resolve(Response.json({ error: 'Authentication unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }));
  handler ??= createAuthHandler({ accounts: databaseAccounts, secret: process.env.AUTH_SESSION_SECRET ?? '', origin: process.env.AUTH_ORIGIN ?? 'http://127.0.0.1:5173', local });
  return handler(request);
}
