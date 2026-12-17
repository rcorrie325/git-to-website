import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { query } from './db.js';

export const COOKIE_NAME = 'encore_session';
const SESSION_DAYS = 30;
const GUEST_HOURS = 24;
const BCRYPT_COST = 10; // same cost Supabase/GoTrue uses ($2a$10$...)

const cookieSecure = () => process.env.COOKIE_SECURE !== 'false';
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

export const hashPassword = (pw) => bcrypt.hash(pw, BCRYPT_COST);

/** Verifies $2a$/$2b$/$2y$ bcrypt hashes (including ones migrated from Supabase). */
export async function verifyPassword(pw, hash) {
  if (!hash || typeof hash !== 'string') return false;
  try {
    return await bcrypt.compare(pw, hash);
  } catch {
    return false;
  }
}

// A real hash to compare against when the email doesn't exist, so response
// time doesn't reveal which emails are registered.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_COST);
export const dummyVerify = (pw) => bcrypt.compare(pw, DUMMY_HASH);

export async function createSession(res, userId, { guest = false, client } = {}) {
  const token = crypto.randomBytes(32).toString('base64url');
  const ms = guest ? GUEST_HOURS * 3600_000 : SESSION_DAYS * 86400_000;
  const expires = new Date(Date.now() + ms);
  await (client ?? { query }).query(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
    [sha256(token), userId, expires],
  );
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: 'lax',
    path: '/',
    expires,
  });
}

export async function destroySession(req, res) {
  const token = readCookie(req, COOKIE_NAME);
  if (token) await query('DELETE FROM sessions WHERE token_hash = $1', [sha256(token)]);
  res.clearCookie(COOKIE_NAME, { httpOnly: true, secure: cookieSecure(), sameSite: 'lax', path: '/' });
}

function readCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    if (part.slice(0, i).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(i + 1).trim());
    } catch {
      return null; // malformed %-encoding: treat as no cookie instead of a 500
    }
  }
  return null;
}

/** Middleware: attaches req.user ({ id, email, is_guest, created_at, first_name, nickname }) if logged in. */
export async function loadUser(req, _res, next) {
  const token = readCookie(req, COOKIE_NAME);
  req.user = null;
  if (token) {
    const { rows } = await query(
      `SELECT u.id, u.email, u.is_guest, u.created_at, p.first_name, p.last_name, p.nickname
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         LEFT JOIN profiles p ON p.user_id = u.id
        WHERE s.token_hash = $1 AND s.expires_at > now()`,
      [sha256(token)],
    );
    req.user = rows[0] ?? null;
  }
  next();
}

export function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Not signed in' });
  next();
}

/** Shape sent to the browser. Only the user's own email is ever exposed. */
export const publicUser = (u) =>
  u && {
    id: u.id,
    email: u.email,
    is_guest: u.is_guest,
    first_name: u.first_name ?? null,
    last_name: u.last_name ?? null,
    nickname: u.nickname ?? null,
    guest_expires_at: u.is_guest ? new Date(new Date(u.created_at).getTime() + GUEST_HOURS * 3600_000).toISOString() : null,
  };

export const GUEST_TTL_HOURS = GUEST_HOURS;
