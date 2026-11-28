import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Sparkles } from 'lucide-react';
import PortfolioLink from '@/components/PortfolioLink';

/** Shown on every signed-in page while the visitor is using a temporary guest sandbox. */
const GuestBanner = () => {
  const { user } = useAuth();
  if (!user?.is_guest) return null;
  const expires = user.guest_expires_at
    ? new Date(user.guest_expires_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : null;
  return (
    <div className="relative z-20 bg-gradient-to-r from-violet-600/90 to-pink-600/90 text-white text-sm px-4 py-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center" data-testid="guest-banner">
      <Sparkles className="h-4 w-4 shrink-0" />
      <span>
        You're trying Encore as a guest with sample concerts. This sandbox is private to you and is deleted after 24 hours{expires ? ` (${expires})` : ''}.
      </span>
      <Link to="/settings" className="font-semibold underline underline-offset-2 hover:text-white/90">
        Create an account to keep it
      </Link>
      <span aria-hidden="true" className="text-white/50">·</span>
      <PortfolioLink className="text-white/85" testId="portfolio-link-banner" />
    </div>
  );
};

export default GuestBanner;
