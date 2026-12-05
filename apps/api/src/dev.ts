import { createServer } from 'node:http';
import { handleHealth } from './health.js';
createServer(async (req, res) => {
  const result = await handleHealth(new Request(new URL(req.url ?? '/', 'http://localhost:3001'), { method: req.method }));
  res.writeHead(result.status, Object.fromEntries(result.headers));
  res.end(await result.text());
}).listen(3001, '127.0.0.1', () => console.info('API listening on http://127.0.0.1:3001'));
