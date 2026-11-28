import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import PortfolioLink from '@/components/PortfolioLink';
import { Music, Star, BarChart3, MapPin, Calendar, Users, Loader2 } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();
  const { user, startGuest } = useAuth();
  const { toast } = useToast();
  const [starting, setStarting] = useState(false);

  // "Get Started" drops visitors straight into a private guest sandbox with
  // sample data (or their dashboard if they're already signed in).
  const handleGetStarted = async () => {
    if (user) return navigate('/dashboard');
    setStarting(true);
    const { error } = await startGuest();
    setStarting(false);
    if (error) {
      toast({ title: 'Could not start a guest session', description: error.message, variant: 'destructive' });
      navigate('/auth?mode=signup');
    } else {
      navigate('/dashboard');
    }
  };

  const features = [
    {
      icon: Music,
      title: 'Track Concerts',
      description: 'Log every show with venue, city, and date details',
    },
    {
      icon: Star,
      title: 'Rate Shows',
      description: 'Give each experience a rating and add notes',
    },
    {
      icon: BarChart3,
      title: 'View Stats',
      description: 'See your concert history and discover patterns',
    },
    {
      icon: MapPin,
      title: 'Map Your Journey',
      description: 'Track which countries and cities you\'ve seen shows in',
    },
    {
      icon: Calendar,
      title: 'Build History',
      description: 'Create a timeline of your live music experiences',
    },
    {
      icon: Users,
      title: 'Follow Artists',
      description: 'Keep track of how many times you\'ve seen each artist',
    },
  ];


  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-3xl" />
      <div className="absolute top-40 right-20 w-48 h-48 bg-pink-500/15 rounded-full blur-3xl" />

      {/* Top nav */}
      <nav className="absolute top-0 inset-x-0 z-20 px-5 py-4 md:px-10 md:py-6">
        <PortfolioLink />
      </nav>

      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center p-5 relative z-10">
        <div className="text-center text-white max-w-4xl animate-fade-in">
          <div className="mb-6">
            <span className="inline-block px-4 py-2 rounded-full bg-white/10 text-sm font-medium text-white/80 backdrop-blur-sm border border-white/10">
              Your Personal Concert Diary
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold mb-6 drop-shadow-[0_4px_20px_rgba(0,0,0,0.3)] tracking-tight">
            Encore
          </h1>
          
          <p className="text-xl md:text-2xl mb-8 text-white/80 font-light max-w-2xl mx-auto">
            Track, rate, and relive every live music experience. 
            Never forget an amazing show again.
          </p>

          <div className="flex gap-4 md:gap-6 justify-center flex-wrap">
            <Button
              onClick={() => navigate('/auth')}
              className="px-8 py-6 text-base font-semibold uppercase tracking-wider bg-white text-[#212846] hover:bg-white/90 rounded-lg shadow-[0_4px_15px_rgba(255,255,255,0.2)] hover:shadow-[0_6px_20px_rgba(255,255,255,0.3)] hover:-translate-y-0.5 transition-all min-w-[150px]"
            >
              Login
            </Button>
            <Button
              onClick={handleGetStarted}
              disabled={starting}
              variant="outline"
              className="px-8 py-6 text-base font-semibold uppercase tracking-wider bg-transparent text-white border-2 border-white hover:bg-white/10 rounded-lg hover:-translate-y-0.5 transition-all min-w-[150px]"
            >
              {starting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Get Started'}
            </Button>
          </div>
          <p className="mt-4 text-sm text-white/60">
            No sign-up needed: "Get Started" opens a private demo with sample concerts.
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-5 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Everything You Need
            </h2>
            <p className="text-white/60 text-lg max-w-2xl mx-auto">
              Keep track of your live music journey with powerful features designed for concert lovers
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="glass-card p-6 hover:bg-white/15 transition-all hover:-translate-y-1 cursor-default"
              >
                <div className="p-3 rounded-xl bg-white/10 w-fit mb-4">
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-white/60">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-5 relative z-10">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-8 md:p-12 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Start Tracking?
            </h2>
            <p className="text-white/70 text-lg mb-8 max-w-xl mx-auto">
              Join thousands of concert lovers who never forget an amazing show. Create your free account today.
            </p>
            <Button
              onClick={() => navigate('/auth?mode=signup')}
              className="px-10 py-6 text-base font-semibold uppercase tracking-wider bg-white text-[#212846] hover:bg-white/90 rounded-lg shadow-[0_4px_15px_rgba(255,255,255,0.2)] hover:shadow-[0_6px_20px_rgba(255,255,255,0.3)] hover:-translate-y-0.5 transition-all"
            >
              Create Free Account
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-5 relative z-10 border-t border-white/10">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-white/40 text-sm">
            © 2024 Encore. Track your live music journey.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
