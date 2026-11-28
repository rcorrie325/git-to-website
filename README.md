# Encore 🎵

**Your Personal Concert Diary** — a full-stack web application for tracking, rating, and discovering live music experiences.

🌐 **Live Site:** [https://encore.apps.ravicorrie.com](https://encore.apps.ravicorrie.com)

![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)

---

## 📋 Project Background

Encore started as a **locally-hosted database web application** for a university databases course. It was later moved to Lovable (frontend hosting) with Supabase (hosted PostgreSQL, auth and Row Level Security), and has since been **moved off Lovable and Supabase**. It is now **fully self-hosted**: a small Node.js API in front of its own PostgreSQL 16 database, packaged with Docker and served at [encore.apps.ravicorrie.com](https://encore.apps.ravicorrie.com).

The content, data and features are preserved through each move: the same schema (with Supabase's `auth.users` replaced by a local `users` table), the same artist catalogue and concert history, and the same user experience. The old Supabase migrations are kept for reference in [`docs/lovable-supabase/`](docs/lovable-supabase/).

---

## 🎵 What is Encore?

Encore is your personal concert journal. If you've ever left an amazing show thinking "I never want to forget this," Encore is for you.

Log every concert you attend—from stadium tours to intimate club shows—and build a complete history of your live music experiences. Rate shows, add notes, track statistics, and see what concerts other music fans are discovering.

### Who is Encore For?
- 🎸 Music lovers who want to remember every show they've attended
- 🎤 Concert-goers tracking how many unique artists they've seen live
- ✈️ People who travel for music and want to log international shows
- 👥 Anyone curious about what concerts others in the community are experiencing

---

## 🎯 User Experience

### Getting Started
1. **Try it instantly** — click **Get Started** for a private guest sandbox pre-filled with sample concerts (no signup; deleted after 24 hours), or create an account with email + password
2. **Log your first concert** — Easy form to record shows you've attended
3. **View your history** — See all your logged concerts in one place
4. **Track your stats** — Watch your concert count grow over time
5. **Explore the community** — See what concerts others have attended

### Dashboard at a Glance
Your personal dashboard shows:
- Total concerts attended
- Unique artists you've seen
- Countries you've experienced live music in
- Your average rating across all shows
- Quick action buttons to log a new concert or view history

### Logging a Concert
1. Search for the artist from a database of 500+ pre-populated artists
2. Enter the venue name (e.g., "Madison Square Garden")
3. Add the city and country
4. Pick the concert date
5. Rate it 1-5 stars
6. Add optional notes about the experience
7. Save — it's instantly added to your history

### Your Concert History
- View all concerts in a clean card-based layout
- Filter by year to see shows from specific periods
- Filter by country to track international concerts
- Filter by rating to find your highest-rated experiences
- See artist images, venue details, and your personal notes

### Visual Design
- Clean, modern dark-themed interface with purple/blue gradients
- Mobile-responsive design for phones, tablets, and desktop
- Card-based layouts for easy scanning
- Star rating system for quick visual reference

---

## 🔐 Demo Access

Click **Get Started** on [encore.apps.ravicorrie.com](https://encore.apps.ravicorrie.com) (or **Try it without an account** on the sign-in page): you get a private guest sandbox with ~40 sample concerts that nobody else can see. No signup is needed. The sandbox is deleted automatically after 24 hours, and you can turn it into a real account from Settings at any time.

---

## ✨ Features

### Authentication & User Management
- Email/password signup and login (bcrypt-hashed passwords, server-side sessions in an httpOnly cookie)
- Instant guest sandboxes with sample data, convertible into a real account
- Password change in Settings (requires the current password)
- Password reset by email is not available (the self-hosted version has no mail service)

### Concert Tracking
- Log concerts with artist (searchable catalogue of 500+ artists with genres and images), venue, city, country, date, rating (1-5 stars) and notes
- Add new artists to the shared catalogue if they are not already listed

### Dashboard & Analytics
- Personal statistics: total concerts, unique artists, countries, average rating
- Quick actions and recent activity for you and the community

### Filtering & Discovery
- Filter by rating (1-5 or unrated), year and country; search by artist or venue
- Community feed showing what other members have seen (by first name or nickname; emails are never shown)

### Concert Management
- Delete concerts with a confirmation dialog

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite, React Router v6, TanStack Query, Tailwind CSS, shadcn/ui, Lucide, Zod |
| API | Node.js 22, Express 5, `pg`, `bcryptjs` |
| Database | PostgreSQL 16 |
| Packaging | Multi-stage Dockerfile, Docker Compose |

One Node process serves both the built SPA (with an `index.html` fallback for client-side routes) and the JSON API under `/api`, so the session cookie and API calls stay same-origin.

---

## 🗄 Database Schema

Defined in [`server/migrations/001_init.sql`](server/migrations/001_init.sql) and applied automatically when the server starts.

```mermaid
erDiagram
    users ||--o| profiles : "has"
    users ||--o{ sessions : "has"
    users ||--o{ user_artist_tracking : "logs"
    users |o--o{ artists : "created_by"
    artists ||--o{ artist_genres : "tagged"
    artists ||--o{ user_artist_tracking : "seen at"
    profiles ||--o{ user_artist_tracking : "user_id"

    users {
        uuid id PK
        text email "unique (case-insensitive); NULL for guests"
        text password_hash "bcrypt; NULL for guests"
        boolean is_guest
        timestamptz created_at
    }
    sessions {
        text token_hash PK "SHA-256 of the cookie token"
        uuid user_id FK
        timestamptz created_at
        timestamptz expires_at
    }
    profiles {
        uuid id PK
        uuid user_id FK "unique"
        text first_name
        text last_name
        text nickname
        timestamptz created_at
        timestamptz updated_at
    }
    artists {
        uuid id PK
        text name
        text country
        text image_url
        text spotify_id
        uuid created_by FK "ON DELETE SET NULL"
        timestamptz created_at
    }
    artist_genres {
        uuid id PK
        uuid artist_id FK
        text genre "unique per artist"
    }
    user_artist_tracking {
        uuid id PK
        uuid user_id FK
        uuid artist_id FK
        text venue
        date concert_date
        text city
        text country
        int rating "CHECK 1-5"
        text notes
        timestamptz created_at
        timestamptz updated_at
    }
```

| Table | Purpose | Keys and constraints |
|-------|---------|----------------------|
| `users` | Accounts (replaces Supabase `auth.users`) | PK `id`; unique `lower(email)`; registered users must have email + password hash |
| `sessions` | Server-side login sessions | PK `token_hash`; FK `user_id → users` (cascade) |
| `profiles` | Display names, one per user | PK `id`; unique FK `user_id → users` (cascade) |
| `artists` | Shared artist catalogue | PK `id`; FK `created_by → users` (set null) |
| `artist_genres` | Genres per artist | PK `id`; FK `artist_id → artists` (cascade); unique `(artist_id, genre)` |
| `user_artist_tracking` | Concerts a user attended | PK `id`; FK `user_id → users` and `→ profiles(user_id)` (cascade); FK `artist_id → artists` (cascade); `rating` between 1 and 5 |

`updated_at` on `profiles` and `user_artist_tracking` is maintained by a `BEFORE UPDATE` trigger. Supabase's Row Level Security policies are enforced in the API's SQL instead: you can only read, add and delete your own concerts and profile; artists and genres are public; any signed-in user can add artists; the community feed reads other registered users' concerts but exposes only their first name / nickname. Guest sandboxes are visible only to the guest who owns them.

---

## 🔌 API

All routes are under `/api` and use JSON. Authentication is a `encore_session` cookie (httpOnly, `SameSite=Lax`, `Secure` by default).

| Method & path | Description |
|---------------|-------------|
| `GET /auth/session` | Current user or `null` |
| `POST /auth/signup` | Create account + profile, sign in |
| `POST /auth/login` | Sign in (rate-limited per IP and per email) |
| `POST /auth/logout` | Sign out |
| `POST /auth/password` | Change password (`current_password`, `new_password`) |
| `POST /guest` | Start a guest sandbox with sample concerts (rate-limited per IP, capped in total) |
| `POST /guest/convert` | Turn the current guest into a registered account |
| `GET /concerts/mine` | Your concerts (`?order=created_at`, `?limit=`) |
| `GET /concerts/community` | Community feed (`?exclude_self=1`, `?limit=`) |
| `POST /concerts` | Log a concert |
| `DELETE /concerts/:id` | Delete one of your concerts |
| `GET /artists?search=` | Search artists (with genres) |
| `POST /artists` | Add an artist |
| `GET /health` | Health check |

Guest users older than 24 hours are deleted by an hourly cleanup in the API process (their concerts, profile and sessions cascade; artists they added stay, with `created_by` set to NULL).

---

## 🛣 Application Routes

| Route | Description | Auth Required |
|-------|-------------|---------------|
| `/` | Landing page; **Get Started** opens a guest sandbox | No |
| `/auth` | Login, signup, and "try it without an account" | No |
| `/dashboard` | User dashboard with stats and recent activity | Yes |
| `/tracker` | Log new concerts | Yes |
| `/my-artists` | View all personal concert history with filters | Yes |
| `/discover` | Browse community concert activity | Yes |
| `/delete-concerts` | Manage and delete logged concerts | Yes |
| `/settings` | Password change, or create an account (guests) | Yes |

---

## 🚀 Self-Hosting

### With Docker Compose

```bash
git clone https://github.com/rcorrie325/git-to-website.git encore
cd encore
cp .env.example .env
# set a strong database password:
sed -i "s/^ENCORE_DB_PASSWORD=.*/ENCORE_DB_PASSWORD=$(openssl rand -hex 24)/" .env
docker compose up -d --build
```

The app is then on `http://127.0.0.1:18080` (change `ENCORE_PORT` in `.env`). The schema is created on first start. Put a TLS-terminating reverse proxy (e.g. Caddy) in front for production. When testing over plain `http://`, set `COOKIE_SECURE=false` in `.env`, otherwise the browser will not keep the session cookie.

| Variable | Default | Meaning |
|----------|---------|---------|
| `ENCORE_DB_PASSWORD` | (required) | Password for the `encore-db` Postgres container |
| `COOKIE_SECURE` | `true` | Mark the session cookie `Secure` (needs HTTPS) |
| `ENCORE_PORT` | `18080` | Host port bound on 127.0.0.1 |
| `MAX_ACTIVE_GUESTS` | `200` | Cap on simultaneous guest sandboxes |
| `GUEST_PER_IP_PER_HOUR` | `10` | Guest sandboxes one IP may start per hour (server env) |
| `GUEST_SAMPLE_SIZE` | `40` | Sample concerts copied into each sandbox (server env) |
| `DEMO_USER_ID` | seeded demo user | Whose history the samples come from (falls back to the user with most concerts) |
| `TRUST_PROXY` | private/loopback networks | Which proxies' `X-Forwarded-For` is trusted for per-IP limits |
| `VITE_PORTFOLIO_URL` | `https://ravicorrie.com/projects/encore` | Where the "← Ravi Corrie" link points (build-time; rebuild to change) |

The server reads its database connection from the standard `PGHOST`/`PGUSER`/`PGPASSWORD`/`PGDATABASE` variables (or `DATABASE_URL`).

### Importing data from Lovable/Supabase

Export each table as a JSON array (`select json_agg(t) from public.<table> t`; for users, `id, email, encrypted_password, created_at, raw_user_meta_data` from `auth.users`) into a directory as `users.json`, `profiles.json`, `artists.json`, `artist_genres.json` and `user_artist_tracking.json`, then:

```bash
docker compose run --rm --no-deps -v /path/to/export:/import:ro encore \
  node server/scripts/import-lovable.mjs /import
```

The import runs in a single transaction, keeps all IDs and timestamps, verifies row counts and refuses to run twice. Supabase password hashes are bcrypt (`$2a$10$…`), so existing users keep their passwords.

To create an account from the command line (e.g. a demo user):

```bash
docker compose exec -e ENCORE_NEW_PASSWORD='…' encore node server/scripts/create-user.mjs demo@example.com Demo User
```

### Local development

```bash
npm install && npm --prefix server install
docker compose up -d encore-db              # or any Postgres 16
PGHOST=… PGUSER=encore PGPASSWORD=… PGDATABASE=encore COOKIE_SECURE=false npm --prefix server start
npm run dev                                  # Vite on :8080, proxies /api to :3000
```

---

## 📁 Project Structure

```
├── Dockerfile               # SPA build + Node runtime (non-root)
├── docker-compose.yml       # encore + encore-db (postgres:16)
├── server/
│   ├── migrations/          # SQL schema migrations (applied at startup)
│   ├── scripts/             # import-lovable.mjs, create-user.mjs
│   └── src/
│       ├── index.js         # Express app: static SPA + /api, guest cleanup
│       ├── routes.js        # API endpoints (access rules as SQL WHERE clauses)
│       ├── auth.js          # bcrypt, sessions, cookies
│       ├── db.js, migrate.js, ratelimit.js
├── src/
│   ├── components/          # shadcn/ui, ProtectedRoute, GuestBanner
│   ├── hooks/useAuth.tsx    # Auth context backed by /api/auth
│   ├── lib/api.ts           # fetch-based API client
│   └── pages/               # Landing, Auth, Dashboard, Tracker, MyArtists, Discover, DeleteConcerts, Settings
└── docs/lovable-supabase/   # Original Supabase migrations (reference only)
```
