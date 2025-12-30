import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Search, Plus, ArrowLeft, Loader2 } from 'lucide-react';
import StarRating from '@/components/ui/star-rating';

interface Artist { id: string; name: string; country: string | null; image_url: string | null; genres?: string[]; }

interface RecentConcert {
  id: string;
  venue: string;
  concert_date: string;
  rating: number | null;
  artist: { name: string };
}

const Tracker = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [artists, setArtists] = useState<Artist[]>([]);
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [showAddNew, setShowAddNew] = useState(false);
  const [newArtistName, setNewArtistName] = useState('');
  const [newArtistCountry, setNewArtistCountry] = useState('');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [concertDate, setConcertDate] = useState('');
  const [rating, setRating] = useState(3);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [recentConcerts, setRecentConcerts] = useState<RecentConcert[]>([]);

  const fetchRecentConcerts = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('user_artist_tracking')
      .select('id, venue, concert_date, rating, artist:artists(name)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);
    if (data) setRecentConcerts(data as RecentConcert[]);
  };

  useEffect(() => {
    fetchRecentConcerts();
  }, [user]);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      searchArtists();
    } else {
      setArtists([]);
    }
  }, [searchQuery]);

  const searchArtists = async () => {
    setSearching(true);
    const { data: artistsData } = await supabase.from('artists').select('*').ilike('name', `%${searchQuery}%`).limit(10);
    
    if (artistsData && artistsData.length > 0) {
      // Fetch genres for all found artists
      const artistIds = artistsData.map(a => a.id);
      const { data: genresData } = await supabase.from('artist_genres').select('artist_id, genre').in('artist_id', artistIds);
      
      // Map genres to artists
      const artistsWithGenres = artistsData.map(artist => ({
        ...artist,
        genres: genresData?.filter(g => g.artist_id === artist.id).map(g => g.genre) || []
      }));
      setArtists(artistsWithGenres);
    } else {
      setArtists([]);
    }
    setSearching(false);
  };

  const handleAddNewArtist = async () => {
    if (!newArtistName.trim()) return;
    setLoading(true);
    const { data, error } = await supabase.from('artists').insert({ name: newArtistName, country: newArtistCountry || null, created_by: user!.id }).select().single();
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    else { setSelectedArtist(data); setShowAddNew(false); toast({ title: 'Artist added!' }); }
    setLoading(false);
  };

  const handleLogConcert = async () => {
    if (!selectedArtist || !venue || !city || !country || !concertDate) {
      toast({ title: 'Missing fields', description: 'Please fill in all required fields', variant: 'destructive' }); return;
    }
    setLoading(true);
    const { error } = await supabase.from('user_artist_tracking').insert({ user_id: user!.id, artist_id: selectedArtist.id, venue, city, country, concert_date: concertDate, rating, notes: notes || null });
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    else {
      toast({ title: 'Concert logged!', description: `${selectedArtist.name} at ${venue}` });
      setSelectedArtist(null); setVenue(''); setCity(''); setCountry(''); setConcertDate(''); setRating(3); setNotes(''); setSearchQuery('');
      fetchRecentConcerts();
    }
    setLoading(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="min-h-screen p-5 md:p-10">
      <div className="max-w-2xl mx-auto">
        <Link to="/dashboard" className="flex items-center gap-2 text-white/70 hover:text-white mb-6 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <h1 className="text-3xl md:text-4xl font-bold text-white mb-8 drop-shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          Track Concert
        </h1>
        
        {!selectedArtist ? (
          <div className="glass-card p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Find Artist</h2>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-white/50" />
                <Input 
                  placeholder="Search artists..." 
                  value={searchQuery} 
                  onChange={(e) => setSearchQuery(e.target.value)} 
                  className="pl-11 bg-white/10 border-white/30 text-white placeholder:text-white/50" 
                />
              </div>
              {searching && <div className="flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-white" /></div>}
              {artists.length > 0 && (
                <div className="space-y-2">
                  {artists.map((artist) => (
                    <button 
                      key={artist.id} 
                      onClick={() => setSelectedArtist(artist)} 
                      className="w-full text-left p-4 rounded-xl bg-white/10 hover:bg-white/20 transition-all flex items-center gap-4"
                    >
                      {artist.image_url && (
                        <img src={artist.image_url} alt={artist.name} className="w-12 h-12 rounded-full object-cover" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-white">{artist.name}</p>
                        {artist.genres && artist.genres.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {artist.genres.slice(0, 2).map((genre) => (
                              <span key={genre} className="text-xs px-2 py-0.5 rounded-full bg-white/20 text-white/80">
                                {genre}
                              </span>
                            ))}
                          </div>
                        )}
                        {artist.country && <p className="text-sm text-white/60 mt-1">{artist.country}</p>}
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {searchQuery.length >= 2 && artists.length === 0 && !searching && (
                <Button 
                  variant="outline" 
                  className="w-full bg-white/10 border-white/30 text-white hover:bg-white/20" 
                  onClick={() => { setShowAddNew(true); setNewArtistName(searchQuery); }}
                >
                  <Plus className="h-4 w-4 mr-2" /> Add "{searchQuery}" as new artist
                </Button>
              )}
              {showAddNew && (
                <div className="space-y-3 p-4 rounded-xl bg-white/5 border border-white/10">
                  <Input placeholder="Artist name" value={newArtistName} onChange={(e) => setNewArtistName(e.target.value)} className="bg-white/10 border-white/30 text-white placeholder:text-white/50" />
                  <Input placeholder="Country (optional)" value={newArtistCountry} onChange={(e) => setNewArtistCountry(e.target.value)} className="bg-white/10 border-white/30 text-white placeholder:text-white/50" />
                  <Button onClick={handleAddNewArtist} disabled={loading} className="w-full bg-white text-[#212846] hover:bg-white/90">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Add Artist'}
                  </Button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                {selectedArtist.image_url && (
                  <img src={selectedArtist.image_url} alt={selectedArtist.name} className="w-16 h-16 rounded-full object-cover" />
                )}
                <div>
                  <h2 className="text-xl font-semibold text-white">{selectedArtist.name}</h2>
                  {selectedArtist.country && <p className="text-white/60">{selectedArtist.country}</p>}
                </div>
              </div>
              <Button variant="ghost" className="text-white/70 hover:text-white hover:bg-white/10" onClick={() => setSelectedArtist(null)}>Change</Button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label className="text-white">Venue *</Label><Input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Madison Square Garden" className="bg-white/10 border-white/30 text-white placeholder:text-white/50" /></div>
                <div><Label className="text-white">Date *</Label><Input type="date" value={concertDate} onChange={(e) => setConcertDate(e.target.value)} className="bg-white/10 border-white/30 text-white" /></div>
                <div><Label className="text-white">City *</Label><Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="New York" className="bg-white/10 border-white/30 text-white placeholder:text-white/50" /></div>
                <div><Label className="text-white">Country *</Label><Input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="USA" className="bg-white/10 border-white/30 text-white placeholder:text-white/50" /></div>
              </div>
              <div><Label className="text-white">Rating</Label><div className="mt-2"><StarRating rating={rating} onRatingChange={setRating} /></div></div>
              <div><Label className="text-white">Notes (optional)</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Amazing show!" className="bg-white/10 border-white/30 text-white placeholder:text-white/50" /></div>
              <Button onClick={handleLogConcert} disabled={loading} className="w-full bg-white text-[#212846] hover:bg-white/90 font-semibold py-6">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Log Concert'}
              </Button>
            </div>
          </div>
        )}

        {/* Recent Additions Section */}
        {recentConcerts.length > 0 && (
          <div className="glass-card p-6 mt-6">
            <h2 className="text-xl font-semibold text-white mb-4">Your Recent Additions</h2>
            <div className="space-y-3">
              {recentConcerts.map((concert) => (
                <div key={concert.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate">{concert.artist.name}</p>
                    <p className="text-sm text-white/60">{concert.venue} • {formatDate(concert.concert_date)}</p>
                  </div>
                  {concert.rating && <StarRating rating={concert.rating} size="sm" readonly />}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tracker;