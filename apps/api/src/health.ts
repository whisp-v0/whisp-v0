import { checkDatabase } from './adapters/database/client.js';
export async function handleHealth(request: Request, probe: () => Promise<void> = checkDatabase): Promise<Response> {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  const path = new URL(request.url).pathname;
  if (!['/api/health', '/api/ready'].includes(path)) return Response.json({ error: 'Not found' }, { status: 404, headers });
  if (request.method !== 'GET' && request.method !== 'HEAD') return Response.json({ error: 'Method not allowed' }, { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
  let status = 200;
  if (path === '/api/ready') {
    try { await probe(); } catch { status = 503; }
  }
  return new Response(request.method === 'HEAD' ? null : JSON.stringify({ status: status === 200 ? 'ok' : 'unavailable' }), { status, headers: { ...headers, 'Content-Type': 'application/json' } });
}
