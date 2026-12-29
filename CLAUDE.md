# Encore (repo: git-to-website): agent notes

A concert diary: React SPA + Express 5 API + its own Postgres 16. One Node process serves both the site and `/api`. Public repo.
Live at https://encore.apps.ravicorrie.com. `README.md` has the features, schema, API routes and settings.

## Work in progress
Every agent that changes this repo updates this section before finishing (and at each checkpoint) and commits it with the work: date, goal, done, state, next, blockers. When something is done, move it to "Recently finished" as one dated line; keep the last 5. This repo is public, so no server, security or personal details.

None right now.

Recently finished:
- 2026-12-29: added this file
- 2026-12-17: dev server binds to localhost only (`c7f3a74`)
- 2026-12-17: malformed session cookies are ignored instead of returning 500 (`0ed7778`)
- 2026-12-17: dependency updates (`3aace0a`)
- 2026-11-28: link back to the portfolio project page (`f2e53cc`)

## Layout
- `src/`: React front end. `pages/`, `hooks/useAuth.tsx`, `lib/api.ts` (fetch client); `components/ui/` is stock shadcn/ui
- `server/src/`: `index.js` (startup, static files, cleanup), `routes.js` (all endpoints and access rules), `auth.js`, `db.js`, `migrate.js`, `ratelimit.js`
- `server/migrations/`: SQL files, applied in name order at startup
- `server/scripts/`: `create-user.mjs`, `import-lovable.mjs`
- `docs/lovable-supabase/`: old Supabase migrations, reference only

## Commands
Two npm packages, each with its own lockfile: the root (front end) and `server/`. Use Node 22, like the image.

```bash
npm ci && npm --prefix server ci
npm run dev                              # Vite on :8080, proxies /api to :3000
npm --prefix server start                # API on :3000; needs the PG* variables (see README)
npm run lint                             # current result not verified
npx tsc -p tsconfig.app.json --noEmit    # type check; current result not verified
heavy npm run build                      # production build, no type check
```

Standalone stack on http://127.0.0.1:18080: `cp .env.example .env`, set `ENCORE_DB_PASSWORD`, then `heavy sudo docker compose up -d --build`.

`heavy` is a wrapper on the author's server (`~/.local/bin/heavy`) that makes heavy jobs take turns; leave it out elsewhere. Write `heavy sudo docker ...`, never `sudo heavy ...`.

There are no automated tests or CI. Check changes by hand: guest sandbox, sign-up and login, log a concert, delete it.

## Deploy
- Pushing deploys nothing. The live app is the `encore` service (database: `encore-db`) in the private `portfolio` repo's `docker-compose.apps.yml`, built from the local checkout of this repo.
- Exact steps, backup, rollback and checks are in that repo's `CLAUDE.md`. From the portfolio folder: `heavy sudo docker compose up -d --build encore`
- Back up first if you add a migration: it runs as soon as the new container starts, and there are no down migrations.
- Verify: https://encore.apps.ravicorrie.com/api/health returns `{"ok":true}`, and **Get Started** opens a guest sandbox.

## Traps
- `npm run build` is plain `vite build` and doesn't type-check, so a type error can ship. Run `tsc` yourself.
- Never edit a migration that has been applied: they are tracked by filename and won't run again. Add `002_*.sql` and so on.
- Access rules are WHERE clauses in `server/src/routes.js` (there is no row-level security). Every new query needs its own user and guest filter.
- Over plain `http://` set `COOKIE_SECURE=false`, or the browser may not keep the session cookie.
- The standalone `encore-db` publishes no host port, so an API running outside Docker can't reach it on `localhost`. Use another Postgres 16 or add a local port mapping (don't commit it).
- `PGHOST`, `PGUSER` and the rest are ignored if `DATABASE_URL` is set.
- Guest sandboxes are deleted after 24 hours. Their samples come from `DEMO_USER_ID`, or else from the user with the most concerts, so an empty database gives empty sandboxes.
- `VITE_PORTFOLIO_URL` is fixed at build time.
- The server is plain JavaScript (ES modules), and ESLint only covers `.ts` and `.tsx` files.
