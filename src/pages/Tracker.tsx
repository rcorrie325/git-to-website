import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import AppLayout from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Search, Plus, Music, Loader2 } from 'lucide-react';
import StarRating from '@/components/ui/star-rating';

interface Artist { id: string; name: string; country: string | null; }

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
  const [rating, setRating] = useState(7);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      searchArtists();
    } else {
      setArtists([]);
    }
  }, [searchQuery]);

  const searchArtists = async () => {
    setSearching(true);
    const { data } = await supabase.from('artists').select('*').ilike('name', `%${searchQuery}%`).limit(10);
    setArtists(data || []);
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
      setSelectedArtist(null); setVenue(''); setCity(''); setCountry(''); setConcertDate(''); setRating(7); setNotes(''); setSearchQuery('');
    }
    setLoading(false);
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold gradient-text">Track Concert</h1>
        
        {!selectedArtist ? (
          <Card className="glass-card">
            <CardHeader><CardTitle>Find Artist</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search artists..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 bg-input" />
              </div>
              {searching && <Loader2 className="h-5 w-5 animate-spin mx-auto" />}
              {artists.length > 0 && (
                <div className="space-y-2">
                  {artists.map((artist) => (
                    <button key={artist.id} onClick={() => setSelectedArtist(artist)} className="w-full text-left p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
                      <p className="font-medium">{artist.name}</p>
                      {artist.country && <p className="text-sm text-muted-foreground">{artist.country}</p>}
                    </button>
                  ))}
                </div>
              )}
              {searchQuery.length >= 2 && artists.length === 0 && !searching && (
                <Button variant="outline" className="w-full" onClick={() => { setShowAddNew(true); setNewArtistName(searchQuery); }}>
                  <Plus className="h-4 w-4 mr-2" /> Add "{searchQuery}" as new artist
                </Button>
              )}
              {showAddNew && (
                <div className="space-y-3 p-4 rounded-lg bg-secondary/30">
                  <Input placeholder="Artist name" value={newArtistName} onChange={(e) => setNewArtistName(e.target.value)} className="bg-input" />
                  <Input placeholder="Country (optional)" value={newArtistCountry} onChange={(e) => setNewArtistCountry(e.target.value)} className="bg-input" />
                  <Button onClick={handleAddNewArtist} disabled={loading} className="w-full">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Add Artist'}</Button>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center"><Music className="h-6 w-6 text-primary" /></div>
                  <div><CardTitle>{selectedArtist.name}</CardTitle>{selectedArtist.country && <p className="text-sm text-muted-foreground">{selectedArtist.country}</p>}</div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSelectedArtist(null)}>Change</Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Venue *</Label><Input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Madison Square Garden" className="bg-input" /></div>
                <div><Label>Date *</Label><Input type="date" value={concertDate} onChange={(e) => setConcertDate(e.target.value)} className="bg-input" /></div>
                <div><Label>City *</Label><Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="New York" className="bg-input" /></div>
                <div><Label>Country *</Label><Input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="USA" className="bg-input" /></div>
              </div>
              <div><Label>Rating</Label><div className="mt-2"><StarRating rating={rating} onRatingChange={setRating} /></div></div>
              <div><Label>Notes (optional)</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Amazing show!" className="bg-input" /></div>
              <Button onClick={handleLogConcert} disabled={loading} className="w-full bg-primary hover:bg-primary/90 neon-glow">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Log Concert'}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
};

export default Tracker;