import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { handleHealth } from './health.js';
import { handleAuth } from './auth/index.js';
createServer(async (req, res) => {
  try {
    const request = new Request(new URL(req.url ?? '/', 'http://127.0.0.1:3001'), {
      method: req.method,
      headers: new Headers(Object.entries(req.headers).flatMap(([key, value]) => value === undefined ? [] : [[key, Array.isArray(value) ? value.join(', ') : value]])),
      ...(!['GET', 'HEAD'].includes(req.method ?? 'GET') ? { body: Readable.toWeb(req) as ReadableStream<Uint8Array>, duplex: 'half' } : {}),
    });
    const result = await (new URL(request.url).pathname.startsWith('/api/auth/') ? handleAuth(request) : handleHealth(request));
    res.writeHead(result.status, Object.fromEntries(result.headers));
    res.end(await result.text());
  } catch { res.writeHead(400); res.end(); }
}).listen(3001, '127.0.0.1', () => console.info('API listening on http://127.0.0.1:3001'));
