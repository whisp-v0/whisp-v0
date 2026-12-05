import { handleHealth } from '../apps/api/src/health.js';
export default { fetch: (request: Request) => handleHealth(request) };
