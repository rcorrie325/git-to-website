#!/usr/bin/env node
// Import the JSON export of the Lovable/Supabase database into Encore's Postgres.
//
//   node server/scripts/import-lovable.mjs <export-dir>
//
// <export-dir> holds users.json (from auth.users: id, email, encrypted_password,
// created_at, raw_user_meta_data), profiles.json, artists.json, artist_genres.json
// and user_artist_tracking.json, each a JSON array of rows.
//
// Everything runs in ONE transaction: IDs and timestamps are preserved, counts are
// verified against the files, and any mismatch rolls the whole import back.
// The target tables must be empty (guest sandboxes are ignored).
import fs from 'node:fs';
import path from 'node:path';
import { pool } from '../src/db.js';
import { migrate } from '../src/migrate.js';

const dir = process.argv[2];
if (!dir) {
  console.error('usage: import-lovable.mjs <export-dir>');
  process.exit(2);
}
const load = (name) => JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), 'utf8')) ?? [];

const data = {
  users: load('users'),
  profiles: load('profiles'),
  artists: load('artists'),
  artist_genres: load('artist_genres'),
  user_artist_tracking: load('user_artist_tracking'),
};

const bcryptRe = /^\$2[aby]\$\d\d\$/;
for (const u of data.users) {
  if (!u.email || !bcryptRe.test(u.encrypted_password ?? '')) {
    console.error(`user ${u.id}: missing email or non-bcrypt password hash; aborting`);
    process.exit(1);
  }
}
const badRating = data.user_artist_tracking.filter((t) => t.rating !== null && (t.rating < 1 || t.rating > 5));
if (badRating.length) {
  console.error(`${badRating.length} concerts have ratings outside 1-5; aborting`);
  process.exit(1);
}

const users = data.users.map((u) => ({
  id: u.id, email: u.email.toLowerCase(), password_hash: u.encrypted_password, is_guest: false, created_at: u.created_at,
}));

await migrate();
const client = await pool.connect();
try {
  await client.query('BEGIN');
  for (const t of ['profiles', 'artists', 'artist_genres', 'user_artist_tracking']) {
    const { rows: [{ n }] } = await client.query(`SELECT count(*)::int AS n FROM ${t} ${t === 'artists' || t === 'artist_genres' ? '' : 'WHERE user_id IN (SELECT id FROM users WHERE NOT is_guest)'}`);
    if (n) throw new Error(`table ${t} already has ${n} non-guest rows; refusing to import twice`);
  }
  const { rows: [{ n: realUsers }] } = await client.query('SELECT count(*)::int AS n FROM users WHERE NOT is_guest');
  if (realUsers) throw new Error(`users already has ${realUsers} registered users; refusing to import twice`);

  const ins = (sql, rows) => client.query(sql, [JSON.stringify(rows)]);
  await ins(`INSERT INTO users (id, email, password_hash, is_guest, created_at)
             SELECT id, email, password_hash, is_guest, created_at FROM json_populate_recordset(NULL::users, $1::json)`, users);
  await ins(`INSERT INTO profiles (id, user_id, first_name, last_name, nickname, created_at, updated_at)
             SELECT id, user_id, first_name, last_name, nickname, created_at, updated_at FROM json_populate_recordset(NULL::profiles, $1::json)`, data.profiles);
  await ins(`INSERT INTO artists (id, name, country, created_at, created_by, image_url, spotify_id)
             SELECT id, name, country, created_at, created_by, image_url, spotify_id FROM json_populate_recordset(NULL::artists, $1::json)`, data.artists);
  await ins(`INSERT INTO artist_genres (id, artist_id, genre)
             SELECT id, artist_id, genre FROM json_populate_recordset(NULL::artist_genres, $1::json)`, data.artist_genres);
  await ins(`INSERT INTO user_artist_tracking (id, user_id, artist_id, venue, concert_date, city, country, rating, notes, created_at, updated_at)
             SELECT id, user_id, artist_id, venue, concert_date, city, country, rating, notes, created_at, updated_at
               FROM json_populate_recordset(NULL::user_artist_tracking, $1::json)`, data.user_artist_tracking);

  const expected = {
    users: users.length, profiles: data.profiles.length, artists: data.artists.length,
    artist_genres: data.artist_genres.length, user_artist_tracking: data.user_artist_tracking.length,
  };
  const actual = {};
  for (const t of Object.keys(expected)) {
    const where = t === 'users' ? 'WHERE NOT is_guest' : t === 'profiles' || t === 'user_artist_tracking' ? 'WHERE user_id IN (SELECT id FROM users WHERE NOT is_guest)' : '';
    const { rows: [{ n }] } = await client.query(`SELECT count(*)::int AS n FROM ${t} ${where}`);
    actual[t] = n;
  }
  console.table(Object.keys(expected).map((t) => ({ table: t, expected: expected[t], imported: actual[t] })));
  const mismatch = Object.keys(expected).filter((t) => expected[t] !== actual[t]);
  if (mismatch.length) throw new Error(`count mismatch in ${mismatch.join(', ')}`);
  await client.query('COMMIT');
  console.log('import committed');
} catch (err) {
  await client.query('ROLLBACK').catch(() => {});
  console.error('import rolled back:', err.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
