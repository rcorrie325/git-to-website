-- Add RLS policy for authenticated users to view all concert entries
CREATE POLICY "Authenticated users can view all concerts"
ON public.user_artist_tracking
FOR SELECT
TO authenticated
USING (true);

-- Insert 1000 fake concert entries for the Test user
INSERT INTO public.user_artist_tracking (user_id, artist_id, venue, city, country, concert_date, rating, notes)
SELECT 
  '1762aa83-675e-47af-9d56-eeb2b559e28e'::uuid as user_id,
  a.id as artist_id,
  (ARRAY['Madison Square Garden', 'O2 Arena', 'Red Rocks Amphitheatre', 'Wembley Stadium', 'The Roxy', 'House of Blues', 'Staples Center', 'Sydney Opera House', 'Budokan', 'Olympia Paris', 'Royal Albert Hall', 'The Fillmore', 'Radio City Music Hall', 'Hollywood Bowl', 'Glastonbury Festival'])[floor(random() * 15 + 1)] as venue,
  (ARRAY['New York', 'London', 'Los Angeles', 'Sydney', 'Tokyo', 'Berlin', 'Paris', 'Toronto', 'Mexico City', 'Amsterdam', 'Chicago', 'San Francisco', 'Melbourne', 'Barcelona', 'Seoul'])[floor(random() * 15 + 1)] as city,
  (ARRAY['USA', 'UK', 'USA', 'Australia', 'Japan', 'Germany', 'France', 'Canada', 'Mexico', 'Netherlands', 'USA', 'USA', 'Australia', 'Spain', 'South Korea'])[floor(random() * 15 + 1)] as country,
  (CURRENT_DATE - (floor(random() * 1825) || ' days')::interval)::date as concert_date,
  CASE WHEN random() > 0.1 THEN floor(random() * 10 + 1)::integer ELSE NULL END as rating,
  CASE WHEN random() > 0.7 THEN (ARRAY['Amazing show!', 'Great energy from the crowd', 'Incredible setlist', 'Best concert ever', 'Loved every moment', 'Would see again', 'Phenomenal performance', 'Unforgettable night'])[floor(random() * 8 + 1)] ELSE NULL END as notes
FROM (
  SELECT id, row_number() OVER (ORDER BY random()) as rn
  FROM public.artists
  CROSS JOIN generate_series(1, 2)
  LIMIT 1000
) a;