-- Add foreign key constraint from user_artist_tracking to profiles
-- This enables PostgREST joins between these tables
ALTER TABLE user_artist_tracking
ADD CONSTRAINT user_artist_tracking_user_id_profiles_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(user_id) ON DELETE CASCADE;