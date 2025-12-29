import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import AppLayout from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Music, Search } from 'lucide-react';
import StarRating from '@/components/ui/star-rating';

interface Concert { id: string; venue: string; city: string; country: string; concert_date: string; rating: number | null; notes: string | null; artist: { name: string }; }

const MyArtists = () => {
  const { user } = useAuth();
  const [concerts, setConcerts] = useState<Concert[]>([]);
  const [filtered, setFiltered] = useState<Concert[]>([]);
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState('all');
  const [countries, setCountries] = useState<string[]>([]);

  useEffect(() => { if (user) fetchConcerts(); }, [user]);

  useEffect(() => {
    let result = concerts;
    if (search) result = result.filter(c => c.artist.name.toLowerCase().includes(search.toLowerCase()) || c.venue.toLowerCase().includes(search.toLowerCase()));
    if (countryFilter !== 'all') result = result.filter(c => c.country === countryFilter);
    setFiltered(result);
  }, [search, countryFilter, concerts]);

  const fetchConcerts = async () => {
    const { data } = await supabase.from('user_artist_tracking').select('id, venue, city, country, concert_date, rating, notes, artist:artists(name)').eq('user_id', user!.id).order('concert_date', { ascending: false });
    if (data) { setConcerts(data as unknown as Concert[]); setFiltered(data as unknown as Concert[]); setCountries([...new Set(data.map(c => c.country))]); }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold gradient-text">My Concerts</h1>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 bg-input" /></div>
          <Select value={countryFilter} onValueChange={setCountryFilter}><SelectTrigger className="w-full sm:w-48 bg-input"><SelectValue placeholder="Country" /></SelectTrigger><SelectContent><SelectItem value="all">All Countries</SelectItem>{countries.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
        </div>
        {filtered.length === 0 ? (
          <Card className="glass-card"><CardContent className="py-12 text-center"><Music className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" /><p className="text-muted-foreground">No concerts found</p></CardContent></Card>
        ) : (
          <div className="grid gap-4">
            {filtered.map(concert => (
              <Card key={concert.id} className="glass-card hover:border-primary/30 transition-colors">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-lg">{concert.artist.name}</p>
                    <p className="text-muted-foreground">{concert.venue} • {concert.city}, {concert.country}</p>
                    <p className="text-sm text-muted-foreground">{new Date(concert.concert_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                  {concert.rating && <StarRating rating={concert.rating} size="sm" readonly />}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default MyArtists;