import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Lock } from 'lucide-react';

const Settings = () => {
  const { updatePassword } = useAuth();
  const { toast } = useToast();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) { 
      toast({ title: 'Error', description: 'Password must be at least 6 characters', variant: 'destructive' }); 
      return; 
    }
    if (newPassword !== confirmPassword) { 
      toast({ title: 'Error', description: 'Passwords do not match', variant: 'destructive' }); 
      return; 
    }
    setLoading(true);
    const { error } = await updatePassword(newPassword);
    if (error) { 
      toast({ title: 'Error', description: error.message, variant: 'destructive' }); 
    } else { 
      toast({ title: 'Success', description: 'Password updated successfully' }); 
      setNewPassword(''); 
      setConfirmPassword(''); 
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen p-5 md:p-10">
      <div className="max-w-xl mx-auto">
        <Link to="/dashboard" className="flex items-center gap-2 text-white/70 hover:text-white mb-6 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <h1 className="text-3xl md:text-4xl font-bold text-white mb-8 drop-shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          Settings
        </h1>

        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <Lock className="h-6 w-6 text-white" />
            <h2 className="text-xl font-semibold text-white">Change Password</h2>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <Label className="text-white">New Password</Label>
              <Input 
                type="password" 
                value={newPassword} 
                onChange={(e) => setNewPassword(e.target.value)} 
                placeholder="••••••••" 
                className="bg-white/10 border-white/30 text-white placeholder:text-white/50" 
              />
            </div>
            <div>
              <Label className="text-white">Confirm Password</Label>
              <Input 
                type="password" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                placeholder="••••••••" 
                className="bg-white/10 border-white/30 text-white placeholder:text-white/50" 
              />
            </div>
            <Button 
              type="submit" 
              disabled={loading} 
              className="bg-white text-[#212846] hover:bg-white/90 font-semibold"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Update Password'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;