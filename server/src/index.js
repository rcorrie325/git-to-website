import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { pool, query } from './db.js';
import { migrate } from './migrate.js';
import { loadUser } from './auth.js';
import { apiRouter } from './routes.js';

const PORT = Number(process.env.PORT ?? 3000);
const DIST = process.env.STATIC_DIR ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist');
const CLEANUP_MS = 60 * 60_000;

const app = express();
app.disable('x-powered-by');
// Only trust X-Forwarded-For from proxies on private/loopback networks
// (Caddy on the Docker network). Override with TRUST_PROXY if needed.
app.set('trust proxy', process.env.TRUST_PROXY || 'loopback, linklocal, uniquelocal');

app.use((_req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
  });
  next();
});

app.use('/api', loadUser, apiRouter());

if (fs.existsSync(DIST)) {
  app.use(express.static(DIST, { index: false, maxAge: '1h', setHeaders: (res, p) => {
    if (p.includes(`${path.sep}assets${path.sep}`)) res.set('Cache-Control', 'public, max-age=31536000, immutable');
  } }));
  // SPA fallback: any other GET renders index.html and React Router takes over.
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    res.set('Cache-Control', 'no-cache');
    res.sendFile(path.join(DIST, 'index.html'));
  });
} else {
  console.warn(`static dir ${DIST} not found; serving API only`);
}

// Last-resort handler (e.g. a DB error while loading the session).
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

/** Delete guest sandboxes older than 24h (cascades to profile, concerts, sessions) and expired sessions. */
async function cleanup() {
  try {
    const g = await query("DELETE FROM users WHERE is_guest AND created_at < now() - interval '24 hours'");
    const s = await query('DELETE FROM sessions WHERE expires_at < now()');
    if (g.rowCount || s.rowCount) console.log(`cleanup: removed ${g.rowCount} guests, ${s.rowCount} expired sessions`);
  } catch (err) {
    console.error('cleanup failed', err);
  }
}

async function main() {
  await migrate();
  await cleanup();
  setInterval(cleanup, CLEANUP_MS).unref();
  const server = app.listen(PORT, () => console.log(`encore listening on :${PORT}`));
  const shutdown = () => server.close(() => pool.end().then(() => process.exit(0)));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
