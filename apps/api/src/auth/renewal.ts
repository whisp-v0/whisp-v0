import { createHmac } from 'node:crypto';
import { z } from 'zod';
import { equal, verifier } from './security.js';
const pendingSchema = z.object({
  id: z.uuid(), version: z.number().int().positive(), exp: z.number().int(),
  sessionDigest: z.string().regex(/^[a-f0-9]{64}$/),
  wakVerifier: z.string().regex(/^[a-f0-9]{64}$/),
}).strict();
export const renewalConfirmation = z.object({
  token: z.string().max(1024), wak: z.string().regex(/^[A-Za-z0-9_-]{43}$/), saved: z.literal(true),
}).strict();
function signature(payload: string, secret: string) {
  // Domain separation prevents a renewal token from being used as a session.
  return createHmac('sha256', secret).update(`whisp-wak-renewal:${payload}`).digest('base64url');
}
export function pendingRenewal(id: string, version: number, sessionToken: string, wak: string, secret: string, now: number) {
  const payload = Buffer.from(JSON.stringify({ id, version, sessionDigest: verifier(sessionToken), wakVerifier: verifier(wak), exp: now + 120_000 })).toString('base64url');
  return `${payload}.${signature(payload, secret)}`;
}
export function readRenewal(token: string, secret: string, now: number) {
  if (token.length > 1024) return;
  const [payload, mac, extra] = token.split('.');
  if (!payload || !mac || extra || !equal(mac, signature(payload, secret))) return;
  try {
    const parsed = pendingSchema.parse(JSON.parse(Buffer.from(payload, 'base64url').toString()));
    if (parsed.exp > now && parsed.exp <= now + 120_000) return parsed;
  } catch { /* Untrusted confirmation token. */ }
}
