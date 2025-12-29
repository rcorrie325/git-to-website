import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Music, Search, ArrowLeft, Globe } from 'lucide-react';
import StarRating from '@/components/ui/star-rating';

interface CommunityConcert {
  id: string;
  venue: string;
  city: string;
  country: string;
  concert_date: string;
  rating: number | null;
  notes: string | null;
  artist: { name: string; image_url: string | null };
  profile: { first_name: string | null } | null;
}

const Discover = () => {
  const { user } = useAuth();
  const [concerts, setConcerts] = useState<CommunityConcert[]>([]);
  const [filtered, setFiltered] = useState<CommunityConcert[]>([]);
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [countries, setCountries] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchConcerts();
  }, [user]);

  useEffect(() => {
    let result = concerts;
    if (search) {
      result = result.filter(
        (c) =>
          c.artist.name.toLowerCase().includes(search.toLowerCase()) ||
          c.venue.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (countryFilter !== 'all') {
      result = result.filter((c) => c.country === countryFilter);
    }
    if (ratingFilter !== 'all') {
      if (ratingFilter === 'none') {
        result = result.filter((c) => c.rating === null);
      } else {
        result = result.filter((c) => c.rating === parseInt(ratingFilter));
      }
    }
    setFiltered(result);
  }, [search, countryFilter, ratingFilter, concerts]);

  const fetchConcerts = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('user_artist_tracking')
      .select(
        'id, venue, city, country, concert_date, rating, notes, user_id, artist:artists(name, image_url)'
      )
      .order('concert_date', { ascending: false })
      .limit(500);

    if (data) {
      // Fetch profiles for all unique user_ids
      const userIds = [...new Set(data.map((c) => c.user_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, first_name')
        .in('user_id', userIds);

      const profileMap = new Map(profiles?.map((p) => [p.user_id, p]) || []);

      const concertsWithProfiles = data.map((c) => ({
        ...c,
        profile: profileMap.get(c.user_id) || null,
      })) as unknown as CommunityConcert[];

      setConcerts(concertsWithProfiles);
      setFiltered(concertsWithProfiles);
      setCountries([...new Set(data.map((c) => c.country))].sort());
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen p-5 md:p-10">
      <div className="max-w-5xl mx-auto">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 text-white/70 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <Globe className="h-8 w-8 text-white/80" />
          <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            Discover Community Concerts
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-white/50" />
            <Input
              placeholder="Search artists or venues..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-11 bg-white/10 border-white/30 text-white placeholder:text-white/50"
            />
          </div>
          <Select value={ratingFilter} onValueChange={setRatingFilter}>
            <SelectTrigger className="w-full sm:w-40 bg-white/10 border-white/30 text-white">
              <SelectValue placeholder="Rating" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Ratings</SelectItem>
              {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((r) => (
                <SelectItem key={r} value={r.toString()}>
                  {r} Stars
                </SelectItem>
              ))}
              <SelectItem value="none">No Rating</SelectItem>
            </SelectContent>
          </Select>
          <Select value={countryFilter} onValueChange={setCountryFilter}>
            <SelectTrigger className="w-full sm:w-48 bg-white/10 border-white/30 text-white">
              <SelectValue placeholder="Country" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Countries</SelectItem>
              {countries.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="glass-card p-12 text-center">
            <p className="text-white/60 text-lg">Loading concerts...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Music className="h-16 w-16 mx-auto mb-4 text-white/30" />
            <p className="text-white/60 text-lg">No concerts found</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-white/60 text-sm mb-4">
              Showing {filtered.length} concert{filtered.length !== 1 ? 's' : ''} from the community
            </p>
            {filtered.map((concert) => (
              <div
                key={concert.id}
                className="glass-card p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 flex-1">
                  {concert.artist.image_url && (
                    <img
                      src={concert.artist.image_url}
                      alt={concert.artist.name}
                      className="w-14 h-14 rounded-full object-cover hidden sm:block"
                    />
                  )}
                  <div className="flex-1">
                    <p className="text-lg font-semibold text-white">{concert.artist.name}</p>
                    <p className="text-white/70 text-sm">
                      {concert.venue} • {concert.city}, {concert.country}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-white/50 text-xs">
                        {new Date(concert.concert_date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                      {concert.profile?.first_name && (
                        <span className="text-white/40 text-xs">
                          • Logged by {concert.profile.first_name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {concert.rating && <StarRating rating={concert.rating} size="sm" readonly />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Discover;
