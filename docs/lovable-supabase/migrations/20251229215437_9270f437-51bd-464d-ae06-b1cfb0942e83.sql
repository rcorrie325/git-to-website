-- Add image_url column to artists table
ALTER TABLE public.artists ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Add spotify_id column for reference
ALTER TABLE public.artists ADD COLUMN IF NOT EXISTS spotify_id TEXT;