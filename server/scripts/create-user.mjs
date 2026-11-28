#!/usr/bin/env node
// Create a registered user (e.g. a demo account) from the command line.
//
//   ENCORE_NEW_PASSWORD=... node server/scripts/create-user.mjs <email> [first_name] [last_name]
//
// The password is read from the environment so it never appears in shell history
// or process listings. Hashed with bcrypt cost 10 ($2a$10$..., the same format
// Supabase/GoTrue produced for the migrated accounts).
import bcrypt from 'bcryptjs';
import { tx, pool } from '../src/db.js';
import { migrate } from '../src/migrate.js';

const [email, firstName = null, lastName = null] = process.argv.slice(2);
const password = process.env.ENCORE_NEW_PASSWORD;
if (!email || !password || password.length < 6) {
  console.error('usage: ENCORE_NEW_PASSWORD=<min 6 chars> create-user.mjs <email> [first_name] [last_name]');
  process.exit(2);
}
await migrate();
const hash = await bcrypt.hash(password, await bcrypt.genSalt(10)); // bcryptjs 2.x emits $2a$
try {
  const id = await tx(async (c) => {
    const { rows: [u] } = await c.query('INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id', [email.toLowerCase(), hash]);
    await c.query('INSERT INTO profiles (user_id, first_name, last_name) VALUES ($1, $2, $3)', [u.id, firstName, lastName]);
    return u.id;
  });
  console.log(`created user ${id}`);
} catch (err) {
  console.error(err.code === '23505' ? 'a user with that email already exists' : err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
