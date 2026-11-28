import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react';
import { api, AppUser } from '@/lib/api';

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  signUp: (email: string, password: string, firstName?: string, lastName?: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  startGuest: () => Promise<{ error: Error | null }>;
  convertGuest: (email: string, password: string, firstName?: string, lastName?: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const toError = (e: unknown) => (e instanceof Error ? e : new Error(String(e)));

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ user: AppUser | null }>('/auth/session')
      .then(({ user }) => setUser(user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const withUser = useCallback(async (fn: () => Promise<{ user: AppUser }>) => {
    try {
      const { user } = await fn();
      setUser(user);
      return { error: null };
    } catch (e) {
      return { error: toError(e) };
    }
  }, []);

  const signUp = (email: string, password: string, firstName?: string, lastName?: string) =>
    withUser(() => api.post('/auth/signup', { email, password, first_name: firstName, last_name: lastName }));

  const signIn = (email: string, password: string) => withUser(() => api.post('/auth/login', { email, password }));

  const startGuest = () => withUser(() => api.post('/guest'));

  const convertGuest = (email: string, password: string, firstName?: string, lastName?: string) =>
    withUser(() => api.post('/guest/convert', { email, password, first_name: firstName, last_name: lastName }));

  const signOut = async () => {
    await api.post('/auth/logout').catch(() => {});
    setUser(null);
  };

  const updatePassword = async (currentPassword: string, newPassword: string) => {
    try {
      await api.post('/auth/password', { current_password: currentPassword, new_password: newPassword });
      return { error: null };
    } catch (e) {
      return { error: toError(e) };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, startGuest, convertGuest, signOut, updatePassword }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
