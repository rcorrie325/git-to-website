import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Lock, UserPlus } from 'lucide-react';

const inputClass = 'bg-white/10 border-white/30 text-white placeholder:text-white/50';

/** Guests: turn the sandbox into a real account (keeps the concerts). */
const CreateAccountCard = () => {
  const { convertGuest } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast({ title: 'Error', description: 'Password must be at least 6 characters', variant: 'destructive' });
      return;
    }
    setLoading(true);
    const { error } = await convertGuest(email, password, firstName, lastName);
    setLoading(false);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Welcome!', description: 'Your account has been created and your concerts are saved.' });
      navigate('/dashboard');
    }
  };

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-3 mb-2">
        <UserPlus className="h-6 w-6 text-white" />
        <h2 className="text-xl font-semibold text-white">Create Your Account</h2>
      </div>
      <p className="text-white/70 text-sm mb-6">
        You're using a guest sandbox that is deleted after 24 hours. Create an account to keep the concerts you've logged here.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div><Label className="text-white">First Name</Label><Input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="John" className={inputClass} /></div>
          <div><Label className="text-white">Last Name</Label><Input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Doe" className={inputClass} /></div>
        </div>
        <div><Label className="text-white">Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} /></div>
        <div><Label className="text-white">Password</Label><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className={inputClass} /></div>
        <Button type="submit" disabled={loading} className="bg-white text-[#212846] hover:bg-white/90 font-semibold">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Account'}
        </Button>
      </form>
    </div>
  );
};

const ChangePasswordCard = () => {
  const { updatePassword } = useAuth();
  const { toast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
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
    const { error } = await updatePassword(currentPassword, newPassword);
    if (error) { 
      toast({ title: 'Error', description: error.message, variant: 'destructive' }); 
    } else { 
      toast({ title: 'Success', description: 'Password updated successfully' }); 
      setCurrentPassword('');
      setNewPassword(''); 
      setConfirmPassword(''); 
    }
    setLoading(false);
  };

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-3 mb-6">
        <Lock className="h-6 w-6 text-white" />
        <h2 className="text-xl font-semibold text-white">Change Password</h2>
      </div>

      <form onSubmit={handleUpdatePassword} className="space-y-4">
        <div>
          <Label className="text-white">Current Password</Label>
          <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="••••••••" className={inputClass} />
        </div>
        <div>
          <Label className="text-white">New Password</Label>
          <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" className={inputClass} />
        </div>
        <div>
          <Label className="text-white">Confirm Password</Label>
          <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" className={inputClass} />
        </div>
        <Button type="submit" disabled={loading} className="bg-white text-[#212846] hover:bg-white/90 font-semibold">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Update Password'}
        </Button>
      </form>
    </div>
  );
};

const Settings = () => {
  const { user } = useAuth();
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

        {user?.is_guest ? <CreateAccountCard /> : <ChangePasswordCard />}
      </div>
    </div>
  );
};

export default Settings;
