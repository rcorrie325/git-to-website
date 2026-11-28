import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Music, Star, BarChart3, Mail, Lock, User, Sparkles } from 'lucide-react';
import { z } from 'zod';

const emailSchema = z.string().email('Please enter a valid email address');
const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');

const Auth = () => {
  const [searchParams] = useSearchParams();
  const [isSignUp, setIsSignUp] = useState(searchParams.get('mode') === 'signup');
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const { signIn, signUp, startGuest, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const validateForm = (emailOnly = false) => {
    const newErrors: { email?: string; password?: string } = {};
    
    const emailResult = emailSchema.safeParse(email);
    if (!emailResult.success) {
      newErrors.email = emailResult.error.errors[0].message;
    }
    
    if (!emailOnly) {
      const passwordResult = passwordSchema.safeParse(password);
      if (!passwordResult.success) {
        newErrors.password = passwordResult.error.errors[0].message;
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTryAsGuest = async () => {
    setGuestLoading(true);
    const { error } = await startGuest();
    setGuestLoading(false);
    if (error) {
      toast({ title: 'Could not start a guest session', description: error.message, variant: 'destructive' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isForgotPassword || !validateForm()) {
      return;
    }
    
    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await signUp(email, password, firstName, lastName);
        if (error) {
          if (error.message.includes('already registered')) {
            toast({
              title: 'Account exists',
              description: 'This email is already registered. Please sign in instead.',
              variant: 'destructive',
            });
          } else {
            toast({
              title: 'Sign up failed',
              description: error.message,
              variant: 'destructive',
            });
          }
        } else {
          toast({
            title: 'Welcome!',
            description: 'Your account has been created.',
          });
        }
      } else {
        const { error } = await signIn(email, password);
        if (error) {
          toast({
            title: 'Sign in failed',
            description: error.message,
            variant: 'destructive',
          });
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: Music,
      title: 'Track Your Concerts',
      description: 'Log every show you attend with venue, date, and artist details',
    },
    {
      icon: Star,
      title: 'Rate Experiences',
      description: 'Give each concert a rating and add personal notes',
    },
    {
      icon: BarChart3,
      title: 'Discover Your Stats',
      description: 'See your concert history, favorite artists, and more',
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-5 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-3xl" />

      <div className="w-full max-w-5xl animate-fade-in relative z-10">
        <Link to="/" className="flex items-center gap-2 text-white/70 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Left side - Branding & Features */}
          <div className="space-y-8">
            {/* Logo and tagline */}
            <div className="space-y-4">
              <h1 className="text-5xl lg:text-6xl font-bold text-white tracking-tight">
                Encore
              </h1>
              <p className="text-xl text-white/70 max-w-md">
                Your personal concert diary. Track, rate, and relive your live music experiences.
              </p>
            </div>

            {/* Feature cards */}
            <div className="space-y-4">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="glass-card p-4 flex items-start gap-4 hover:bg-white/15 transition-colors"
                >
                  <div className="p-2 rounded-lg bg-white/10">
                    <feature.icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{feature.title}</h3>
                    <p className="text-sm text-white/60">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Social proof */}
            <div className="hidden lg:block pt-4">
              <p className="text-white/50 text-sm italic">
                "Finally, a simple way to remember all the amazing shows I've been to."
              </p>
              <p className="text-white/40 text-xs mt-2">— Concert enthusiast</p>
            </div>
          </div>

          {/* Right side - Auth Form */}
          <div className="glass-card p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">
                {isForgotPassword ? 'Reset Password' : isSignUp ? 'Create Account' : 'Welcome Back'}
              </h2>
              <p className="text-white/70">
                {isForgotPassword
                  ? 'Password reset by email is not available'
                  : isSignUp
                  ? 'Start tracking your concert experiences'
                  : 'Sign in to your Encore account'}
              </p>
            </div>

            {isForgotPassword ? (
              <div className="space-y-3 text-white/80 text-sm leading-relaxed" data-testid="reset-note">
                <p>
                  This self-hosted version of Encore doesn't send email, so passwords can't be reset by link.
                </p>
                <p>
                  If you're signed in, you can change your password in <span className="font-semibold text-white">Settings</span>.
                  Otherwise, contact the site owner to have it reset.
                </p>
              </div>
            ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && !isForgotPassword && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName" className="text-white">First Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                      <Input
                        id="firstName"
                        placeholder="John"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="bg-white/10 border-white/30 text-white placeholder:text-white/50 pl-10"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName" className="text-white">Last Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                      <Input
                        id="lastName"
                        placeholder="Doe"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="bg-white/10 border-white/30 text-white placeholder:text-white/50 pl-10"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-white">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors({ ...errors, email: undefined });
                    }}
                    className="bg-white/10 border-white/30 text-white placeholder:text-white/50 pl-10"
                    required
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-red-400">{errors.email}</p>
                )}
              </div>

              {!isForgotPassword && (
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-white">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrors({ ...errors, password: undefined });
                      }}
                      className="bg-white/10 border-white/30 text-white placeholder:text-white/50 pl-10"
                      required
                    />
                  </div>
                  {errors.password && (
                    <p className="text-sm text-red-400">{errors.password}</p>
                  )}
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-white text-[#212846] hover:bg-white/90 font-semibold py-6 rounded-lg shadow-[0_4px_15px_rgba(255,255,255,0.2)] hover:shadow-[0_6px_20px_rgba(255,255,255,0.3)] hover:-translate-y-0.5 transition-all mt-6"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isSignUp ? (
                  'Create Account'
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>
            )}

            {!isForgotPassword && (
              <div className="mt-6">
                <div className="flex items-center gap-3 text-white/40 text-xs uppercase tracking-wider">
                  <div className="h-px flex-1 bg-white/20" />
                  or
                  <div className="h-px flex-1 bg-white/20" />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleTryAsGuest}
                  disabled={guestLoading}
                  className="w-full mt-4 bg-white/10 border-white/30 text-white hover:bg-white/20 py-6"
                >
                  {guestLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (<><Sparkles className="h-4 w-4 mr-2" />Try it without an account</>)}
                </Button>
                <p className="text-xs text-white/50 text-center mt-2">
                  Get a private sandbox with sample concerts. It's deleted after 24 hours.
                </p>
              </div>
            )}

            <div className="mt-6 text-center space-y-2">
              {!isForgotPassword && !isSignUp && (
                <button
                  type="button"
                  onClick={() => setIsForgotPassword(true)}
                  className="text-sm text-white/70 hover:text-white transition-colors block w-full"
                >
                  Forgot your password?
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (isForgotPassword) {
                    setIsForgotPassword(false);
                  } else {
                    setIsSignUp(!isSignUp);
                  }
                }}
                className="text-sm text-white/70 hover:text-white transition-colors"
              >
                {isForgotPassword
                  ? 'Back to Sign In'
                  : isSignUp
                  ? 'Already have an account? Sign in'
                  : "Don't have an account? Sign up"}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile social proof */}
        <div className="lg:hidden text-center mt-8">
          <p className="text-white/50 text-sm italic">
            "Finally, a simple way to remember all the amazing shows I've been to."
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
