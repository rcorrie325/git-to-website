import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Music, Users, Globe, Star, LogOut, Settings, Compass, ListMusic, Trash2 } from 'lucide-react';
import StarRating from '@/components/ui/star-rating';

interface ConcertStats {
  totalConcerts: number;
  uniqueArtists: number;
  countries: number;
  avgRating: number;
}

interface CommunityConcert {
  id: string;
  venue: string;
  city: string;
  country: string;
  concert_date: string;
  rating: number | null;
  artist: { name: string; image_url: string | null };
  profile: { nickname: string | null; first_name: string | null } | null;
}

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<ConcertStats>({ totalConcerts: 0, uniqueArtists: 0, countries: 0, avgRating: 0 });
  const [myRecentConcerts, setMyRecentConcerts] = useState<CommunityConcert[]>([]);
  const [communityConcerts, setCommunityConcerts] = useState<CommunityConcert[]>([]);
  const [filteredCommunity, setFilteredCommunity] = useState<CommunityConcert[]>([]);
  const [selectedRatings, setSelectedRatings] = useState<(number | 'none')[]>([]);
  const [filteredMyRecent, setFilteredMyRecent] = useState<CommunityConcert[]>([]);
  const [mySelectedRatings, setMySelectedRatings] = useState<(number | 'none')[]>([]);

  useEffect(() => {
    if (user) {
      fetchStats();
      fetchMyRecentConcerts();
      fetchCommunityConcerts();
    }
  }, [user]);

  useEffect(() => {
    if (selectedRatings.length === 0) {
      setFilteredCommunity(communityConcerts);
    } else {
      setFilteredCommunity(
        communityConcerts.filter((c) => {
          if (c.rating === null) return selectedRatings.includes('none');
          return selectedRatings.includes(c.rating);
        })
      );
    }
  }, [selectedRatings, communityConcerts]);

  useEffect(() => {
    if (mySelectedRatings.length === 0) {
      setFilteredMyRecent(myRecentConcerts);
    } else {
      setFilteredMyRecent(
        myRecentConcerts.filter((c) => {
          if (c.rating === null) return mySelectedRatings.includes('none');
          return mySelectedRatings.includes(c.rating);
        })
      );
    }
  }, [mySelectedRatings, myRecentConcerts]);

  const toggleRating = (rating: number | 'none') => {
    setSelectedRatings((prev) =>
      prev.includes(rating) ? prev.filter((r) => r !== rating) : [...prev, rating]
    );
  };

  const toggleMyRating = (rating: number | 'none') => {
    setMySelectedRatings((prev) =>
      prev.includes(rating) ? prev.filter((r) => r !== rating) : [...prev, rating]
    );
  };

  const fetchStats = async () => {
    const { data } = await supabase
      .from('user_artist_tracking')
      .select('artist_id, country, rating')
      .eq('user_id', user!.id);

    if (data) {
      const uniqueArtists = new Set(data.map((d) => d.artist_id)).size;
      const countries = new Set(data.map((d) => d.country)).size;
      const ratings = data.filter((d) => d.rating !== null).map((d) => d.rating as number);
      const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

      setStats({
        totalConcerts: data.length,
        uniqueArtists,
        countries,
        avgRating: Math.round(avgRating * 10) / 10,
      });
    }
  };

  const fetchMyRecentConcerts = async () => {
    const { data } = await supabase
      .from('user_artist_tracking')
      .select('id, venue, city, country, concert_date, rating, artist:artists(name, image_url), profile:profiles!user_artist_tracking_user_id_profiles_fkey(nickname, first_name)')
      .eq('user_id', user!.id)
      .order('concert_date', { ascending: false })
      .limit(5);

    if (data) {
      setMyRecentConcerts(data as unknown as CommunityConcert[]);
    }
  };

  const fetchCommunityConcerts = async () => {
    const { data } = await supabase
      .from('user_artist_tracking')
      .select('id, venue, city, country, concert_date, rating, artist:artists(name, image_url), profile:profiles!user_artist_tracking_user_id_profiles_fkey(nickname, first_name)')
      .neq('user_id', user!.id)
      .order('concert_date', { ascending: false })
      .limit(10);

    if (data) {
      setCommunityConcerts(data as unknown as CommunityConcert[]);
      setFilteredCommunity(data as unknown as CommunityConcert[]);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const statCards = [
    { label: 'Total Concerts', value: stats.totalConcerts, icon: Music, color: 'from-pink-500 to-rose-500' },
    { label: 'Unique Artists', value: stats.uniqueArtists, icon: Users, color: 'from-violet-500 to-purple-500' },
    { label: 'Countries', value: stats.countries, icon: Globe, color: 'from-cyan-500 to-blue-500' },
    { label: 'Avg Rating', value: stats.avgRating || '-', icon: Star, color: 'from-amber-500 to-orange-500' },
  ];

  const quickActions = [
    { label: 'Log Concert', icon: Music, to: '/tracker', color: 'bg-gradient-to-r from-pink-500 to-rose-500' },
    { label: 'My Concerts', icon: ListMusic, to: '/my-artists', color: 'bg-gradient-to-r from-violet-500 to-purple-500' },
    { label: 'Discover', icon: Compass, to: '/discover', color: 'bg-gradient-to-r from-cyan-500 to-blue-500' },
    { label: 'Delete Concerts', icon: Trash2, to: '/delete-concerts', color: 'bg-gradient-to-r from-red-500 to-rose-600' },
  ];

  return (
    <div className="min-h-screen p-5 md:p-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              Welcome back!
            </h1>
            <p className="text-white/70 mt-1">{user?.email}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="icon" onClick={() => navigate('/settings')} className="bg-white/10 border-white/30 text-white hover:bg-white/20">
              <Settings className="h-5 w-5" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleSignOut} className="bg-white/10 border-white/30 text-white hover:bg-white/20">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {statCards.map((stat) => (
            <div key={stat.label} className="glass-card p-5 text-center">
              <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-white/60 text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {quickActions.map((action) => (
            <Link key={action.label} to={action.to} className={`${action.color} p-5 rounded-2xl text-center hover:scale-105 transition-transform`}>
              <action.icon className="h-8 w-8 mx-auto mb-2 text-white" />
              <p className="text-white font-medium">{action.label}</p>
            </Link>
          ))}
        </div>

        {/* My Recent Concerts */}
        <div className="glass-card p-6 mb-10">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white">My Recent Concerts</h2>
            <Link to="/my-artists" className="text-white/70 hover:text-white text-sm transition-colors">
              View All →
            </Link>
          </div>

          {/* Rating Filter */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-white/70 text-sm mr-2">Rating:</span>
            {[5, 4, 3, 2, 1].map((rating) => (
              <button
                key={rating}
                onClick={() => toggleMyRating(rating)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                  mySelectedRatings.includes(rating)
                    ? 'bg-white text-[#212846]'
                    : 'bg-white/10 text-white/70 border border-white/30 hover:bg-white/20'
                }`}
              >
                {rating}
              </button>
            ))}
            <button
              onClick={() => toggleMyRating('none')}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                mySelectedRatings.includes('none')
                  ? 'bg-white text-[#212846]'
                  : 'bg-white/10 text-white/70 border border-white/30 hover:bg-white/20'
              }`}
            >
              No Rating
            </button>
            {mySelectedRatings.length > 0 && (
              <button
                onClick={() => setMySelectedRatings([])}
                className="px-3 py-1.5 rounded-full text-sm font-medium bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30 transition-all"
              >
                Clear
              </button>
            )}
          </div>

          {myRecentConcerts.length === 0 ? (
            <div className="text-center py-8">
              <Music className="h-12 w-12 mx-auto mb-3 text-white/30" />
              <p className="text-white/60">No concerts logged yet</p>
              <Link to="/tracker">
                <Button className="mt-4 bg-white text-[#212846] hover:bg-white/90">Log Your First Concert</Button>
              </Link>
            </div>
          ) : filteredMyRecent.length === 0 ? (
            <div className="text-center py-8">
              <Music className="h-12 w-12 mx-auto mb-3 text-white/30" />
              <p className="text-white/60">No concerts match the selected filters</p>
              <Button variant="outline" className="mt-4 bg-white/10 border-white/30 text-white hover:bg-white/20" onClick={() => setMySelectedRatings([])}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMyRecent.map((concert) => (
                <div key={concert.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-4">
                    {concert.artist.image_url && (
                      <img src={concert.artist.image_url} alt={concert.artist.name} className="w-12 h-12 rounded-full object-cover hidden sm:block" />
                    )}
                    <div>
                      <p className="text-white font-medium">{concert.artist.name}</p>
                      <p className="text-white/60 text-sm">{concert.venue} • {concert.city}</p>
                      <p className="text-white/40 text-xs">{new Date(concert.concert_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                    </div>
                  </div>
                  {concert.rating && <StarRating rating={concert.rating} size="sm" readonly />}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Community Concerts */}
        <div className="glass-card p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white">Community Concerts</h2>
            <Link to="/discover" className="text-white/70 hover:text-white text-sm transition-colors">
              View All →
            </Link>
          </div>

          {/* Rating Filter */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-white/70 text-sm mr-2">Rating:</span>
            {[5, 4, 3, 2, 1].map((rating) => (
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
                className="px-3 py-1.5 rounded-full text-sm font-medium bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30 transition-all"
              >
                Clear
              </button>
            )}
          </div>

          {filteredCommunity.length === 0 ? (
            <div className="text-center py-8">
              <Music className="h-12 w-12 mx-auto mb-3 text-white/30" />
              <p className="text-white/60">No community concerts found</p>
              {selectedRatings.length > 0 && (
                <Button variant="outline" className="mt-4 bg-white/10 border-white/30 text-white hover:bg-white/20" onClick={() => setSelectedRatings([])}>
                  Clear Filters
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredCommunity.map((concert) => (
                <div key={concert.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-4">
                    {concert.artist.image_url && (
                      <img src={concert.artist.image_url} alt={concert.artist.name} className="w-12 h-12 rounded-full object-cover hidden sm:block" />
                    )}
                    <div>
                      <p className="text-white font-medium">{concert.artist.name}</p>
                      <p className="text-white/60 text-sm">{concert.venue} • {concert.city}</p>
                      <p className="text-white/40 text-xs">
                        {new Date(concert.concert_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        {concert.profile && ` • by ${concert.profile.nickname || concert.profile.first_name || 'Anonymous'}`}
                      </p>
                    </div>
                  </div>
                  {concert.rating && <StarRating rating={concert.rating} size="sm" readonly />}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;