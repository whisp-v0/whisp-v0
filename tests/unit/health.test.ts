import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleHealth } from '../../apps/api/src/health.js';
import { databaseUrl } from '../../apps/api/src/config/env.js';
test('liveness never queries the database', async () => {
  const response = await handleHealth(new Request('https://demo.test/api/health'), async () => { throw new Error('must not query'); });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
});
test('readiness probes database and redacts failures', async () => {
  assert.equal((await handleHealth(new Request('https://demo.test/api/ready'), async () => {})).status, 200);
  const response = await handleHealth(new Request('https://demo.test/api/ready'), async () => { throw new Error('secret connection string'); });
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { status: 'unavailable' });
});
test('unknown routes, methods and HEAD are handled', async () => {
  assert.equal((await handleHealth(new Request('https://demo.test/api/missing'))).status, 404);
  const rejected = await handleHealth(new Request('https://demo.test/api/ready', { method: 'POST' }), async () => { assert.fail(); });
  assert.equal(rejected.status, 405);
  assert.equal(rejected.headers.get('Allow'), 'GET, HEAD');
  assert.equal(await (await handleHealth(new Request('https://demo.test/api/health', { method: 'HEAD' }))).text(), '');
});
test('environment validation rejects missing, non-Neon and non-TLS URLs without exposing values', () => {
  for (const value of [undefined, 'secret', 'postgresql://user:secret@example.com/db?sslmode=require', 'postgresql://user:secret@demo.neon.tech/db']) {
    assert.throws(() => databaseUrl({ DATABASE_URL: value }), /^Error: DATABASE_URL must be a Neon PostgreSQL URL with sslmode=require$/);
  }
  const valid = 'postgresql://user:secret@demo-pooler.neon.tech/db?sslmode=require';
  assert.equal(databaseUrl({ DATABASE_URL: valid }), valid);
});
