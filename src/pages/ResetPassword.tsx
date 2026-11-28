import { Link } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';

// Password reset emails were a Supabase feature. The self-hosted Encore has no
// mail service, so this old link target only explains what to do instead.
const ResetPassword = () => (
  <div className="min-h-screen flex items-center justify-center p-5">
    <div className="w-full max-w-md">
      <Link to="/auth" className="flex items-center gap-2 text-white/70 hover:text-white mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" />
        Back to sign in
      </Link>
      <div className="glass-card p-8 text-center space-y-4">
        <Lock className="h-10 w-10 mx-auto text-white" />
        <h1 className="text-2xl font-bold text-white">Password reset unavailable</h1>
        <p className="text-white/70">
          Encore doesn't send email, so reset links aren't supported. Signed-in users can change their password in
          Settings; otherwise, contact the site owner.
        </p>
      </div>
    </div>
  </div>
);

export default ResetPassword;
