import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center p-5">
      <div className="text-center text-white max-w-xl animate-fade-in">
        <h1 className="text-5xl md:text-6xl font-bold mb-4 drop-shadow-[0_4px_20px_rgba(0,0,0,0.3)] tracking-tight">
          Syncd
        </h1>
        <p className="text-xl md:text-2xl mb-12 opacity-95 font-light">
          Track all of the artists you have seen live!
        </p>
        <div className="flex gap-6 justify-center flex-wrap">
          <Button
            onClick={() => navigate('/auth')}
            className="px-8 py-6 text-base font-semibold uppercase tracking-wider bg-white text-[#212846] hover:bg-white/90 rounded-lg shadow-[0_4px_15px_rgba(255,255,255,0.2)] hover:shadow-[0_6px_20px_rgba(255,255,255,0.3)] hover:-translate-y-0.5 transition-all min-w-[150px]"
          >
            Login
          </Button>
          <Button
            onClick={() => navigate('/auth?mode=signup')}
            variant="outline"
            className="px-8 py-6 text-base font-semibold uppercase tracking-wider bg-transparent text-white border-2 border-white hover:bg-white/10 rounded-lg hover:-translate-y-0.5 transition-all min-w-[150px]"
          >
            Register
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Landing;