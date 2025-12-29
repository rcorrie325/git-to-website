import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Music, Star, MapPin, Calendar, ArrowRight } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-background concert-pattern overflow-hidden">
      {/* Hero Section */}
      <div className="relative">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative container mx-auto px-4 py-12 lg:py-24">
          {/* Header */}
          <header className="flex items-center justify-between mb-16 lg:mb-24">
            <div className="flex items-center gap-2">
              <Music className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold gradient-text">ConcertLog</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/auth">
                <Button variant="ghost" className="text-foreground hover:text-primary">
                  Sign In
                </Button>
              </Link>
              <Link to="/auth?mode=signup">
                <Button className="bg-primary hover:bg-primary/90 neon-glow">
                  Get Started
                </Button>
              </Link>
            </div>
          </header>

          {/* Hero Content */}
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 animate-fade-in">
              Track Every
              <span className="gradient-text block mt-2">Concert Experience</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.2s' }}>
              Log the artists you've seen live, rate your experiences, and build your personal concert history. Never forget a show again.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.4s' }}>
              <Link to="/auth?mode=signup">
                <Button size="lg" className="bg-primary hover:bg-primary/90 neon-glow px-8 py-6 text-lg">
                  Start Tracking Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/auth">
                <Button variant="outline" size="lg" className="border-border hover:bg-secondary px-8 py-6 text-lg">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 mt-20 lg:mt-32">
            <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '0.5s' }}>
              <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                <Music className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Artist Database</h3>
              <p className="text-muted-foreground">
                Search from our database of artists or add new ones you discover at shows.
              </p>
            </div>

            <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '0.6s' }}>
              <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center mb-4">
                <Star className="h-6 w-6 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Rate & Review</h3>
              <p className="text-muted-foreground">
                Rate each concert from 1-10 and add notes about your experience.
              </p>
            </div>

            <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '0.7s' }}>
              <div className="w-12 h-12 rounded-lg bg-neon-blue/20 flex items-center justify-center mb-4">
                <MapPin className="h-6 w-6 text-neon-blue" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Track Venues</h3>
              <p className="text-muted-foreground">
                Log venues, cities, and countries to see your concert journey around the world.
              </p>
            </div>
          </div>

          {/* Stats Preview */}
          <div className="mt-20 lg:mt-32 text-center">
            <div className="inline-flex items-center gap-2 text-muted-foreground mb-8">
              <Calendar className="h-5 w-5" />
              <span>Your concert stats, beautifully displayed</span>
            </div>
            <div className="glass-card p-8 max-w-3xl mx-auto">
              <div className="grid grid-cols-3 gap-8">
                <div>
                  <div className="text-4xl font-bold gradient-text">42</div>
                  <div className="text-muted-foreground text-sm mt-1">Concerts Attended</div>
                </div>
                <div>
                  <div className="text-4xl font-bold gradient-text">28</div>
                  <div className="text-muted-foreground text-sm mt-1">Unique Artists</div>
                </div>
                <div>
                  <div className="text-4xl font-bold gradient-text">12</div>
                  <div className="text-muted-foreground text-sm mt-1">Countries</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2024 ConcertLog. Track your live music journey.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;