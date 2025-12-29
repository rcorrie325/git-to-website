-- Create profiles table for user information
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT,
  last_name TEXT,
  nickname TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create artists table (global artist database)
CREATE TABLE public.artists (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Enable RLS on artists
ALTER TABLE public.artists ENABLE ROW LEVEL SECURITY;

-- Everyone can view artists
CREATE POLICY "Anyone can view artists" ON public.artists
  FOR SELECT USING (true);

-- Authenticated users can add artists
CREATE POLICY "Authenticated users can add artists" ON public.artists
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Create artist_genres table
CREATE TABLE public.artist_genres (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  artist_id UUID NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
  genre TEXT NOT NULL,
  UNIQUE(artist_id, genre)
);

-- Enable RLS on artist_genres
ALTER TABLE public.artist_genres ENABLE ROW LEVEL SECURITY;

-- Everyone can view genres
CREATE POLICY "Anyone can view artist genres" ON public.artist_genres
  FOR SELECT USING (true);

-- Authenticated users can add genres
CREATE POLICY "Authenticated users can add genres" ON public.artist_genres
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Create user_artist_tracking table (concert experiences)
CREATE TABLE public.user_artist_tracking (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  artist_id UUID NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
  venue TEXT NOT NULL,
  concert_date DATE NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 10),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on user_artist_tracking
ALTER TABLE public.user_artist_tracking ENABLE ROW LEVEL SECURITY;

-- Users can only see their own tracking
CREATE POLICY "Users can view their own tracking" ON public.user_artist_tracking
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tracking" ON public.user_artist_tracking
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tracking" ON public.user_artist_tracking
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tracking" ON public.user_artist_tracking
  FOR DELETE USING (auth.uid() = user_id);

-- Create function to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name'
  );
  RETURN NEW;
END;
$$;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Add update triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_artist_tracking_updated_at
  BEFORE UPDATE ON public.user_artist_tracking
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();