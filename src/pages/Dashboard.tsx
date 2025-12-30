import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Music, Star, MapPin, Calendar, LogOut, Settings, Plus, Globe } from 'lucide-react';
import StarRating from '@/components/ui/star-rating';

interface ConcertStats {
  totalConcerts: number;
  uniqueArtists: number;
  uniqueCountries: number;
  avgRating: number;
}

interface CommunityConcert {
  id: string;
  venue: string;
  city: string;
  country: string;
  concert_date: string;
  rating: number | null;
  user_id: string;
  artist: { name: string };
  profile: { first_name: string | null; nickname: string | null } | null;
}

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<ConcertStats>({
    totalConcerts: 0,
    uniqueArtists: 0,
    uniqueCountries: 0,
    avgRating: 0,
  });
  const [concerts, setConcerts] = useState<CommunityConcert[]>([]);
  const [filteredConcerts, setFilteredConcerts] = useState<CommunityConcert[]>([]);
  const [selectedRatings, setSelectedRatings] = useState<(number | 'none')[]>([]);

  useEffect(() => {
    if (user) {
      fetchStats();
      fetchConcerts();
    }
  }, [user]);

  useEffect(() => {
    if (selectedRatings.length === 0) {
      setFilteredConcerts(concerts);
    } else {
      setFilteredConcerts(
        concerts.filter((c) => {
          if (c.rating === null) {
            return selectedRatings.includes('none');
          }
          return selectedRatings.includes(c.rating);
        })
      );
    }
  }, [selectedRatings, concerts]);

  const toggleRating = (rating: number | 'none') => {
    setSelectedRatings((prev) =>
      prev.includes(rating) ? prev.filter((r) => r !== rating) : [...prev, rating]
    );
  };

  const fetchStats = async () => {
    const { data: concerts } = await supabase
      .from('user_artist_tracking')
      .select('artist_id, country, rating')
      .eq('user_id', user!.id);

    if (concerts) {
      const uniqueArtists = new Set(concerts.map((c) => c.artist_id)).size;
      const uniqueCountries = new Set(concerts.map((c) => c.country)).size;
      const ratings = concerts.filter((c) => c.rating).map((c) => c.rating!);
      const avgRating = ratings.length > 0
        ? ratings.reduce((a, b) => a + b, 0) / ratings.length
        : 0;

      setStats({
        totalConcerts: concerts.length,
        uniqueArtists,
        uniqueCountries,
        avgRating: Math.round(avgRating * 10) / 10,
      });
    }
  };

  const fetchConcerts = async () => {
    const { data } = await supabase
      .from('user_artist_tracking')
      .select(`id, venue, city, country, concert_date, rating, user_id, artist:artists(name), profile:profiles(first_name, nickname)`)
      .order('concert_date', { ascending: false })
      .limit(100);

    if (data) {
      setConcerts(data as unknown as CommunityConcert[]);
      setFilteredConcerts(data as unknown as CommunityConcert[]);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const statCards = [
    { title: 'Concerts Attended', value: stats.totalConcerts, icon: Music },
    { title: 'Artists Seen', value: stats.uniqueArtists, icon: Star },
    { title: 'Countries Visited', value: stats.uniqueCountries, icon: MapPin },
    { title: 'Avg Rating', value: stats.avgRating || '-', icon: Calendar },
  ];

  return (
    <div className="min-h-screen p-5 md:p-10">
      {/* Header */}
      <header className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-5 mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          Dashboard
        </h1>
        <div className="flex gap-3">
          <Link to="/settings">
            <Button
              variant="outline"
              className="bg-white/10 border-2 border-white/30 text-white hover:bg-white/20 hover:border-white/50 backdrop-blur-sm hover:-translate-y-0.5 transition-all"
            >
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </Link>
          <Button
            onClick={handleSignOut}
            variant="outline"
            className="bg-white/10 border-2 border-white/30 text-white hover:bg-white/20 hover:border-white/50 backdrop-blur-sm hover:-translate-y-0.5 transition-all"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {statCards.map((stat) => (
          <div key={stat.title} className="glass-card p-8 text-center">
            <div className="text-5xl font-bold mb-2 stat-number">{stat.value}</div>
            <div className="text-white/80 text-sm uppercase tracking-wider">{stat.title}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <Link to="/tracker" className="block">
          <div className="glass-card p-6 text-center cursor-pointer">
            <Plus className="h-8 w-8 mx-auto mb-3 text-white" />
            <h3 className="text-lg font-semibold text-white">Track Concert</h3>
            <p className="text-white/60 text-sm mt-1">Log a new concert experience</p>
          </div>
        </Link>
        <Link to="/my-artists" className="block">
          <div className="glass-card p-6 text-center cursor-pointer">
            <Music className="h-8 w-8 mx-auto mb-3 text-white" />
            <h3 className="text-lg font-semibold text-white">My Concerts</h3>
            <p className="text-white/60 text-sm mt-1">View your logged concerts</p>
          </div>
        </Link>
        <Link to="/discover" className="block">
          <div className="glass-card p-6 text-center cursor-pointer">
            <Globe className="h-8 w-8 mx-auto mb-3 text-white" />
            <h3 className="text-lg font-semibold text-white">Discover</h3>
            <p className="text-white/60 text-sm mt-1">Explore community concerts</p>
          </div>
        </Link>
        <Link to="/settings" className="block">
          <div className="glass-card p-6 text-center cursor-pointer">
            <Settings className="h-8 w-8 mx-auto mb-3 text-white" />
            <h3 className="text-lg font-semibold text-white">Settings</h3>
            <p className="text-white/60 text-sm mt-1">Manage your account</p>
          </div>
        </Link>
      </div>

      {/* Community Concerts */}
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Community Concerts</h2>
          <Link to="/discover">
            <Button variant="ghost" className="text-white/70 hover:text-white hover:bg-white/10">
              View All
            </Button>
          </Link>
        </div>

        {/* Rating Filter */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-white/70 text-sm mr-2">Rating:</span>
          {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((rating) => (
            <button
              key={rating}
              onClick={() => toggleRating(rating)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                selectedRatings.includes(rating)
                  ? 'bg-white text-[#212846]'
                  : 'bg-white/10 text-white/70 border border-white/30 hover:bg-white/20'
              }`}
            >
              {rating}
            </button>
          ))}
          <button
            onClick={() => toggleRating('none')}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
              selectedRatings.includes('none')
                ? 'bg-white text-[#212846]'
                : 'bg-white/10 text-white/70 border border-white/30 hover:bg-white/20'
            }`}
          >
            No Rating
          </button>
          {selectedRatings.length > 0 && (
            <button
              onClick={() => setSelectedRatings([])}
              className="px-3 py-1.5 rounded-full text-sm font-medium bg-white/5 text-white/50 hover:bg-white/10 transition-all"
            >
              Clear
            </button>
          )}
        </div>

        <p className="text-white/50 text-sm mb-4">
          Showing {filteredConcerts.length} concert{filteredConcerts.length !== 1 ? 's' : ''}
        </p>

        {filteredConcerts.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Music className="h-16 w-16 mx-auto mb-4 text-white/30" />
            <p className="text-white/60 text-lg">No concerts found</p>
            {selectedRatings.length > 0 ? (
              <Button
                onClick={() => setSelectedRatings([])}
                className="mt-4 bg-white text-[#212846] hover:bg-white/90"
              >
                Clear Filters
              </Button>
            ) : (
              <Link to="/tracker">
                <Button className="mt-4 bg-white text-[#212846] hover:bg-white/90">
                  Log Your First Concert
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredConcerts.map((concert) => (
              <div key={concert.id} className="glass-card p-5 flex items-center justify-between">
                <div>
                  <p className="text-lg font-semibold text-white">{concert.artist.name}</p>
                  <p className="text-white/70 text-sm">
                    {concert.venue} • {concert.city}, {concert.country}
                  </p>
                  <p className="text-white/50 text-xs mt-1">
                    {new Date(concert.concert_date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                    {concert.profile && (
                      <span>
                        {' '}• Logged by {concert.profile.nickname || concert.profile.first_name || 'Anonymous'}
                        {concert.user_id === user?.id && ' (You)'}
                      </span>
                    )}
                  </p>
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

export default Dashboard;