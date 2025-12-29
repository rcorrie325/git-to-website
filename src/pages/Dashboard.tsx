import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import AppLayout from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Music, Star, MapPin, Calendar, Plus, TrendingUp } from 'lucide-react';
import StarRating from '@/components/ui/star-rating';

interface ConcertStats {
  totalConcerts: number;
  uniqueArtists: number;
  uniqueCountries: number;
  avgRating: number;
}

interface RecentConcert {
  id: string;
  venue: string;
  city: string;
  country: string;
  concert_date: string;
  rating: number | null;
  artist: {
    name: string;
  };
}

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<ConcertStats>({
    totalConcerts: 0,
    uniqueArtists: 0,
    uniqueCountries: 0,
    avgRating: 0,
  });
  const [recentConcerts, setRecentConcerts] = useState<RecentConcert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchStats();
      fetchRecentConcerts();
    }
  }, [user]);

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
    setLoading(false);
  };

  const fetchRecentConcerts = async () => {
    const { data } = await supabase
      .from('user_artist_tracking')
      .select(`
        id,
        venue,
        city,
        country,
        concert_date,
        rating,
        artist:artists(name)
      `)
      .eq('user_id', user!.id)
      .order('concert_date', { ascending: false })
      .limit(5);

    if (data) {
      setRecentConcerts(data as unknown as RecentConcert[]);
    }
  };

  const statCards = [
    {
      title: 'Concerts Attended',
      value: stats.totalConcerts,
      icon: Music,
      color: 'text-primary',
      bgColor: 'bg-primary/20',
    },
    {
      title: 'Unique Artists',
      value: stats.uniqueArtists,
      icon: Star,
      color: 'text-accent',
      bgColor: 'bg-accent/20',
    },
    {
      title: 'Countries Visited',
      value: stats.uniqueCountries,
      icon: MapPin,
      color: 'text-neon-blue',
      bgColor: 'bg-neon-blue/20',
    },
    {
      title: 'Avg Rating',
      value: stats.avgRating || '-',
      icon: TrendingUp,
      color: 'text-primary',
      bgColor: 'bg-primary/20',
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Your concert journey at a glance</p>
          </div>
          <Link to="/tracker">
            <Button className="bg-primary hover:bg-primary/90 neon-glow">
              <Plus className="h-4 w-4 mr-2" />
              Log Concert
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat) => (
            <Card key={stat.title} className="glass-card border-border/50">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-3xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Concerts */}
        <Card className="glass-card border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Recent Concerts
            </CardTitle>
            <Link to="/my-artists">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentConcerts.length === 0 ? (
              <div className="text-center py-8">
                <Music className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground">No concerts logged yet</p>
                <Link to="/tracker">
                  <Button className="mt-4" variant="outline">
                    Log Your First Concert
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentConcerts.map((concert) => (
                  <div
                    key={concert.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                  >
                    <div className="flex-1">
                      <p className="font-semibold">{concert.artist.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {concert.venue} • {concert.city}, {concert.country}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(concert.concert_date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    {concert.rating && (
                      <StarRating rating={concert.rating} size="sm" readonly />
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default Dashboard;