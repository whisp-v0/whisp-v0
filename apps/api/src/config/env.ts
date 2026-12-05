export function databaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  try {
    const value = env.DATABASE_URL;
    if (!value) throw new Error();
    const url = new URL(value);
    if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.username || !url.password || !url.pathname.slice(1) || !url.hostname.endsWith('.neon.tech') || url.searchParams.get('sslmode') !== 'require') throw new Error();
    return value;
  } catch { throw new Error('DATABASE_URL must be a Neon PostgreSQL URL with sslmode=require'); }
}
