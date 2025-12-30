import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Trash2 } from "lucide-react";
import StarRating from "@/components/ui/star-rating";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Concert {
  id: string;
  venue: string;
  city: string;
  country: string;
  concert_date: string;
  rating: number | null;
  artist: {
    name: string;
    image_url: string | null;
  };
}

const DeleteConcerts = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [concerts, setConcerts] = useState<Concert[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchConcerts = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("user_artist_tracking")
      .select("id, venue, city, country, concert_date, rating, artist:artists(name, image_url)")
      .eq("user_id", user.id)
      .order("concert_date", { ascending: false });

    if (error) {
      console.error("Error fetching concerts:", error);
      toast({
        title: "Error",
        description: "Failed to load concerts",
        variant: "destructive",
      });
    } else {
      setConcerts(data as Concert[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchConcerts();
  }, [user]);

  const handleDelete = async (concertId: string) => {
    setDeletingId(concertId);
    
    const { error } = await supabase
      .from("user_artist_tracking")
      .delete()
      .eq("id", concertId)
      .eq("user_id", user?.id);

    if (error) {
      console.error("Error deleting concert:", error);
      toast({
        title: "Error",
        description: "Failed to delete concert",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Concert deleted successfully",
      });
      setConcerts(concerts.filter((c) => c.id !== concertId));
    }
    setDeletingId(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/dashboard")}
            className="hover:bg-muted"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Manage Concerts</h1>
            <p className="text-muted-foreground">Delete concerts from your history</p>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading...</div>
        ) : concerts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No concerts to manage</p>
            <Button onClick={() => navigate("/tracker")}>Log Your First Concert</Button>
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Artist</TableHead>
                  <TableHead>Venue</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead className="w-[80px]">Delete</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {concerts.map((concert) => (
                  <TableRow key={concert.id}>
                    <TableCell className="font-medium">{concert.artist.name}</TableCell>
                    <TableCell>{concert.venue}</TableCell>
                    <TableCell>{concert.city}, {concert.country}</TableCell>
                    <TableCell>{formatDate(concert.concert_date)}</TableCell>
                    <TableCell>
                      {concert.rating ? (
                        <StarRating rating={concert.rating} readonly size="sm" />
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            disabled={deletingId === concert.id}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Concert</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete your {concert.artist.name} concert at {concert.venue}? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(concert.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeleteConcerts;
