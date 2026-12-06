import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import * as argon2 from 'argon2';
import { z } from 'zod';
export const credentials = z.object({
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,32}$/),
  password: z.string().min(12).max(128),
  wak: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
}).strict();
export const signup = credentials.omit({ wak: true }).extend({ confirmation: z.string() }).refine(x => x.password === x.confirmation);
export const verifier = (wak: string) => createHash('sha256').update(wak).digest('hex');
export const newWak = () => randomBytes(32).toString('base64url');
export const hashPassword = (password: string) => argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
export const verifyPassword = (hash: string, password: string) => argon2.verify(hash, password);
export function equal(a: string, b: string): boolean {
  const x = Buffer.from(a); const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
const payloadSchema = z.object({ id: z.uuid(), version: z.number().int().positive(), exp: z.number().int() }).strict();
export function session(id: string, version: number, secret: string, now: number): string {
  const payload = Buffer.from(JSON.stringify({ id, version, exp: now + 300_000 })).toString('base64url');
  return `${payload}.${createHmac('sha256', secret).update(payload).digest('base64url')}`;
}
export function readSession(token: string, secret: string, now: number) {
  if (token.length > 1024) return;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra || !equal(signature, createHmac('sha256', secret).update(payload).digest('base64url'))) return;
  try {
    const data = payloadSchema.parse(JSON.parse(Buffer.from(payload, 'base64url').toString()));
    if (data.exp > now && data.exp <= now + 300_000) return data;
  } catch { /* Untrusted cookie. */ }
}
// Single-process demo limiter: no IPs or usernames retained; constant-size state.
export class Limits {
  private window = 0;
  private count = 0;
  private active = 0;
  enter(now: number): boolean {
    if (now - this.window >= 60_000) { this.window = now; this.count = 0; }
    if (this.count >= 20 || this.active >= 2) return false;
    this.count++; this.active++; return true;
  }
  leave() { this.active--; }
}
// Rotating secret for signing session cookies. In a real deployment, this should be stored in a secure location and rotated periodically.
