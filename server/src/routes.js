import express from 'express';
import { query, tx } from './db.js';
import {
  createSession, destroySession, requireUser, publicUser,
  hashPassword, verifyPassword, dummyVerify,
} from './auth.js';
import { createLimiter, limit } from './ratelimit.js';

const MAX_GUESTS = Number(process.env.MAX_ACTIVE_GUESTS || 200);
const GUEST_SAMPLE_SIZE = Number(process.env.GUEST_SAMPLE_SIZE || 40);
const DEMO_USER_ID = process.env.DEMO_USER_ID || '1762aa83-675e-47af-9d56-eeb2b559e28e';

const loginIpLimiter = createLimiter({ windowMs: 15 * 60_000, max: 30 });
const loginEmailLimiter = createLimiter({ windowMs: 15 * 60_000, max: 10 });
const signupLimiter = createLimiter({ windowMs: 60 * 60_000, max: 10 });
const guestLimiter = createLimiter({ windowMs: 60 * 60_000, max: Number(process.env.GUEST_PER_IP_PER_HOUR || 10) });
const writeLimiter = createLimiter({ windowMs: 60 * 60_000, max: 300 });
const artistLimiter = createLimiter({ windowMs: 60 * 60_000, max: 30 });

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const bad = (msg) => new HttpError(400, msg);

function str(v, name, { required = false, max = 200 } = {}) {
  if (v === undefined || v === null || (typeof v === 'string' && v.trim() === '')) {
    if (required) throw bad(`${name} is required`);
    return null;
  }
  if (typeof v !== 'string') throw bad(`${name} must be a string`);
  const s = v.trim();
  if (s.length > max) throw bad(`${name} is too long (max ${max} characters)`);
  return s;
}

function credentials(body) {
  const email = str(body?.email, 'Email', { required: true, max: 254 }).toLowerCase();
  if (!EMAIL_RE.test(email)) throw bad('Please enter a valid email address');
  const password = body?.password;
  if (typeof password !== 'string' || password.length < 6) throw bad('Password must be at least 6 characters');
  if (password.length > 72) throw bad('Password must be at most 72 characters');
  return { email, password };
}

const CONCERT_COLS = `t.id, t.user_id, t.artist_id, t.venue, t.city, t.country,
  to_char(t.concert_date, 'YYYY-MM-DD') AS concert_date, t.rating, t.notes, t.created_at,
  json_build_object('name', a.name, 'image_url', a.image_url) AS artist`;

export function apiRouter() {
  const r = express.Router();
  r.use(express.json({ limit: '16kb' }));

  r.get('/health', async (_req, res) => {
    await query('SELECT 1');
    res.json({ ok: true });
  });

  // ---------- auth ----------
  r.get('/auth/session', (req, res) => res.json({ user: publicUser(req.user) }));

  r.post('/auth/signup', limit(signupLimiter, (req) => req.ip), async (req, res) => {
    const { email, password } = credentials(req.body);
    const firstName = str(req.body.first_name, 'First name', { max: 100 });
    const lastName = str(req.body.last_name, 'Last name', { max: 100 });
    const hash = await hashPassword(password);
    const user = await tx(async (c) => {
      const exists = await c.query('SELECT 1 FROM users WHERE lower(email) = $1', [email]);
      if (exists.rowCount) throw bad('User already registered');
      const { rows: [u] } = await c.query(
        'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, is_guest, created_at',
        [email, hash],
      );
      // Was the on_auth_user_created trigger in Supabase.
      await c.query('INSERT INTO profiles (user_id, first_name, last_name) VALUES ($1, $2, $3)', [u.id, firstName, lastName]);
      await createSession(res, u.id, { client: c });
      return { ...u, first_name: firstName, last_name: lastName };
    });
    res.status(201).json({ user: publicUser(user) });
  });

  r.post('/auth/login', limit(loginIpLimiter, (req) => req.ip), async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) throw bad('Email and password are required');
    if (!loginEmailLimiter.hit(email)) throw new HttpError(429, 'Too many login attempts, please try again later.');
    const { rows: [u] } = await query(
      `SELECT u.id, u.email, u.is_guest, u.created_at, u.password_hash, p.first_name, p.last_name, p.nickname
         FROM users u LEFT JOIN profiles p ON p.user_id = u.id
        WHERE lower(u.email) = $1 AND NOT u.is_guest`,
      [email],
    );
    const ok = u ? await verifyPassword(password, u.password_hash) : (await dummyVerify(password), false);
    if (!ok) throw bad('Invalid login credentials');
    loginEmailLimiter.reset(email);
    await createSession(res, u.id);
    res.json({ user: publicUser(u) });
  });

  r.post('/auth/logout', async (req, res) => {
    await destroySession(req, res);
    res.json({ ok: true });
  });

  r.post('/auth/password', requireUser, limit(loginIpLimiter, (req) => req.ip), async (req, res) => {
    if (req.user.is_guest) throw new HttpError(403, 'Guest accounts have no password. Create an account to set one.');
    const current = typeof req.body?.current_password === 'string' ? req.body.current_password : '';
    const next = req.body?.new_password;
    if (typeof next !== 'string' || next.length < 6) throw bad('Password must be at least 6 characters');
    if (next.length > 72) throw bad('Password must be at most 72 characters');
    const { rows: [u] } = await query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    if (!(await verifyPassword(current, u?.password_hash))) throw bad('Current password is incorrect');
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [await hashPassword(next), req.user.id]);
    res.json({ ok: true });
  });

  // ---------- guest sandbox ----------
  r.post('/guest', limit(guestLimiter, (req) => req.ip, 'Too many guest sessions from your network. Please try again later.'), async (req, res) => {
    const user = await tx(async (c) => {
      // Serialise guest creation so the cap can't be raced past.
      await c.query('SELECT pg_advisory_xact_lock(918273)');
      const { rows: [{ n }] } = await c.query('SELECT count(*)::int AS n FROM users WHERE is_guest');
      if (n >= MAX_GUESTS) throw new HttpError(503, 'Too many people are trying Encore right now. Please try again later or create an account.');
      const { rows: [u] } = await c.query('INSERT INTO users (is_guest) VALUES (true) RETURNING id, email, is_guest, created_at');
      await c.query("INSERT INTO profiles (user_id, first_name, nickname) VALUES ($1, 'Guest', NULL)", [u.id]);
      // Copy a random slice of the demo user's history into the sandbox.
      await c.query(
        `INSERT INTO user_artist_tracking (user_id, artist_id, venue, concert_date, city, country, rating, notes)
         SELECT $1, artist_id, venue, concert_date, city, country, rating, notes
           FROM user_artist_tracking
          WHERE user_id = COALESCE(
                  (SELECT id FROM users WHERE id = $2::uuid),
                  (SELECT user_id FROM user_artist_tracking t JOIN users x ON x.id = t.user_id
                    WHERE NOT x.is_guest GROUP BY user_id ORDER BY count(*) DESC LIMIT 1))
          ORDER BY random()
          LIMIT $3`,
        [u.id, DEMO_USER_ID, GUEST_SAMPLE_SIZE],
      );
      await createSession(res, u.id, { guest: true, client: c });
      return { ...u, first_name: 'Guest' };
    });
    res.status(201).json({ user: publicUser(user) });
  });

  // Turn the current guest sandbox into a real account (keeps its concerts).
  r.post('/guest/convert', requireUser, limit(signupLimiter, (req) => req.ip), async (req, res) => {
    if (!req.user.is_guest) throw bad('Already a registered account');
    const { email, password } = credentials(req.body);
    const firstName = str(req.body.first_name, 'First name', { max: 100 });
    const lastName = str(req.body.last_name, 'Last name', { max: 100 });
    const hash = await hashPassword(password);
    const user = await tx(async (c) => {
      const exists = await c.query('SELECT 1 FROM users WHERE lower(email) = $1', [email]);
      if (exists.rowCount) throw bad('User already registered');
      const { rows: [u] } = await c.query(
        `UPDATE users SET email = $1, password_hash = $2, is_guest = false, created_at = now()
          WHERE id = $3 AND is_guest RETURNING id, email, is_guest, created_at`,
        [email, hash, req.user.id],
      );
      if (!u) throw bad('Already a registered account');
      await c.query('UPDATE profiles SET first_name = $1, last_name = $2 WHERE user_id = $3', [firstName, lastName, u.id]);
      // Replace the 24h guest session with a normal one.
      await c.query('DELETE FROM sessions WHERE user_id = $1', [u.id]);
      await createSession(res, u.id, { client: c });
      return { ...u, first_name: firstName, last_name: lastName };
    });
    res.json({ user: publicUser(user) });
  });

  // ---------- concerts ----------
  // Own concerts (RLS "Users can view their own tracking" -> WHERE user_id = me).
  r.get('/concerts/mine', requireUser, async (req, res) => {
    const order = req.query.order === 'created_at' ? 't.created_at DESC' : 't.concert_date DESC, t.created_at DESC';
    const lim = Math.min(Math.max(parseInt(req.query.limit, 10) || 5000, 1), 5000);
    const { rows } = await query(
      `SELECT ${CONCERT_COLS} FROM user_artist_tracking t JOIN artists a ON a.id = t.artist_id
        WHERE t.user_id = $1 ORDER BY ${order} LIMIT $2`,
      [req.user.id, lim],
    );
    res.json(rows);
  });

  // Community feed: every signed-in user can read concerts of registered users
  // (RLS "Authenticated users can view all concerts"). Guest sandboxes are private:
  // they are only visible to the guest who owns them. Only first name / nickname
  // of the author is exposed, never an email.
  r.get('/concerts/community', requireUser, async (req, res) => {
    const excludeSelf = req.query.exclude_self === '1';
    const lim = Math.min(Math.max(parseInt(req.query.limit, 10) || 500, 1), 500);
    const { rows } = await query(
      `SELECT ${CONCERT_COLS},
              json_build_object('first_name', p.first_name, 'nickname', p.nickname) AS profile
         FROM user_artist_tracking t
         JOIN artists a ON a.id = t.artist_id
         JOIN users u ON u.id = t.user_id
         LEFT JOIN profiles p ON p.user_id = t.user_id
        WHERE (NOT u.is_guest OR t.user_id = $1)
          AND ($2::boolean IS FALSE OR t.user_id <> $1)
        ORDER BY t.concert_date DESC, t.created_at DESC
        LIMIT $3`,
      [req.user.id, excludeSelf, lim],
    );
    res.json(rows);
  });

  r.post('/concerts', requireUser, limit(writeLimiter, (req) => req.user.id), async (req, res) => {
    const b = req.body ?? {};
    if (typeof b.artist_id !== 'string' || !UUID_RE.test(b.artist_id)) throw bad('Please choose an artist');
    const venue = str(b.venue, 'Venue', { required: true });
    const city = str(b.city, 'City', { required: true, max: 100 });
    const country = str(b.country, 'Country', { required: true, max: 100 });
    const date = str(b.concert_date, 'Date', { required: true, max: 10 });
    if (!DATE_RE.test(date) || Number.isNaN(Date.parse(date))) throw bad('Date must be YYYY-MM-DD');
    let rating = b.rating ?? null;
    if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) throw bad('Rating must be 1-5');
    const notes = str(b.notes, 'Notes', { max: 2000 });
    const { rows: [row] } = await query(
      `INSERT INTO user_artist_tracking (user_id, artist_id, venue, city, country, concert_date, rating, notes)
       SELECT $1, a.id, $3, $4, $5, $6, $7, $8 FROM artists a WHERE a.id = $2
       RETURNING id`,
      [req.user.id, b.artist_id, venue, city, country, date, rating, notes],
    );
    if (!row) throw bad('Artist not found');
    res.status(201).json(row);
  });

  // RLS "Users can delete their own tracking" -> AND user_id = me.
  r.delete('/concerts/:id', requireUser, async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'Concert not found');
    const { rowCount } = await query('DELETE FROM user_artist_tracking WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    if (!rowCount) throw new HttpError(404, 'Concert not found');
    res.json({ ok: true });
  });

  // ---------- artists (public read, authenticated insert) ----------
  r.get('/artists', async (req, res) => {
    const q = typeof req.query.search === 'string' ? req.query.search.slice(0, 100) : '';
    const pattern = `%${q.replace(/[\\%_]/g, (m) => '\\' + m)}%`;
    const { rows } = await query(
      `SELECT a.id, a.name, a.country, a.image_url, a.spotify_id, a.created_at,
              COALESCE((SELECT array_agg(g.genre ORDER BY g.genre) FROM artist_genres g WHERE g.artist_id = a.id), '{}') AS genres
         FROM artists a
        WHERE a.name ILIKE $1
        ORDER BY a.name
        LIMIT 10`,
      [pattern],
    );
    res.json(rows);
  });

  r.post('/artists', requireUser, limit(artistLimiter, (req) => req.user.id, 'You have added a lot of artists recently. Please try again later.'), async (req, res) => {
    const name = str(req.body?.name, 'Artist name', { required: true });
    const country = str(req.body?.country, 'Country', { max: 100 });
    const { rows: [a] } = await query(
      `INSERT INTO artists (name, country, created_by) VALUES ($1, $2, $3)
       RETURNING id, name, country, image_url, spotify_id, created_at`,
      [name, country, req.user.id],
    );
    res.status(201).json({ ...a, genres: [] });
  });

  r.use((_req, res) => res.status(404).json({ error: 'Not found' }));

  // eslint-disable-next-line no-unused-vars
  r.use((err, _req, res, _next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' });
    if (err?.code === '23505') return res.status(400).json({ error: 'Already exists' });
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  });

  return r;
}
