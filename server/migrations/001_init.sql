-- Encore schema (self-hosted). Replaces Supabase's auth.users with a local
-- users table; everything else mirrors the original Lovable/Supabase schema.
-- Row-level security is not used: the API enforces access in WHERE clauses.

CREATE EXTENSION IF NOT EXISTS pgcrypto; -- gen_random_uuid() (built in on PG13+, kept for clarity)

-- Accounts. Guests are temporary sandbox users with no email/password.
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT,
  password_hash TEXT,
  is_guest      BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT users_credentials_check
    CHECK (is_guest OR (email IS NOT NULL AND password_hash IS NOT NULL))
);
CREATE UNIQUE INDEX users_email_lower_key ON users (lower(email));
CREATE INDEX users_guest_created_idx ON users (created_at) WHERE is_guest;

-- Server-side sessions. Only the SHA-256 of the cookie token is stored.
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX sessions_user_idx ON sessions (user_id);
CREATE INDEX sessions_expires_idx ON sessions (expires_at);

-- One profile per user (created in the signup transaction; was a trigger on auth.users).
CREATE TABLE profiles (
  id         UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  first_name TEXT,
  last_name  TEXT,
  nickname   TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Global artist catalogue (shared reference data). If the creating user is
-- deleted (e.g. an expired guest) the artist stays and created_by becomes NULL.
CREATE TABLE artists (
  id         UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name       TEXT NOT NULL,
  country    TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  image_url  TEXT,
  spotify_id TEXT
);
CREATE INDEX artists_name_lower_idx ON artists (lower(name));

CREATE TABLE artist_genres (
  id        UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
  genre     TEXT NOT NULL,
  UNIQUE (artist_id, genre)
);

-- Concert experiences (one row per user per show).
CREATE TABLE user_artist_tracking (
  id           UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  artist_id    UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
  venue        TEXT NOT NULL,
  concert_date DATE NOT NULL,
  city         TEXT NOT NULL,
  country      TEXT NOT NULL,
  rating       INTEGER,
  notes        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- The original schema had two checks (1-10, later 1-5 after a data
  -- conversion). The app and all existing data use 1-5.
  CONSTRAINT rating_range CHECK (rating >= 1 AND rating <= 5),
  CONSTRAINT user_artist_tracking_user_id_profiles_fkey
    FOREIGN KEY (user_id) REFERENCES profiles(user_id) ON DELETE CASCADE
);
CREATE INDEX uat_user_date_idx ON user_artist_tracking (user_id, concert_date DESC);
CREATE INDEX uat_date_idx ON user_artist_tracking (concert_date DESC);
CREATE INDEX uat_artist_idx ON user_artist_tracking (artist_id);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_artist_tracking_updated_at
  BEFORE UPDATE ON user_artist_tracking
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
