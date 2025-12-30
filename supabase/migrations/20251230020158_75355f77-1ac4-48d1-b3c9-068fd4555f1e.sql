-- Convert existing ratings: divide by 2 and take ceiling
-- 1-2 -> 1, 3-4 -> 2, 5-6 -> 3, 7-8 -> 4, 9-10 -> 5
UPDATE user_artist_tracking 
SET rating = CEIL(rating::numeric / 2)::integer
WHERE rating IS NOT NULL;

-- Add a check constraint to enforce 1-5 range going forward
ALTER TABLE user_artist_tracking 
ADD CONSTRAINT rating_range CHECK (rating >= 1 AND rating <= 5);