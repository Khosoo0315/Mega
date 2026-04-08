import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Session, User } from '@supabase/supabase-js';
import { toast } from 'sonner';

interface AuthUser {
  id: string;
  email: string | null;
  username: string | null;
  avatarUrl: string | null;
  steamId: string | null;
  balance: number;
  isAdmin: boolean;
  roles: string[];
}

interface AuthContextType {
  user: AuthUser | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, username: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithSteam: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const normalizeSteamId = (value?: string | null): string | null => {
  if (!value) return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  const directMatch = trimmed.match(/^(\d{17,})$/);
  if (directMatch) return directMatch[1];

  const emailMatch = trimmed.match(/^steam_(\d{17,})@steam\.local$/i);
  if (emailMatch) return emailMatch[1];

  const profileUrlMatch = trimmed.match(/steamcommunity\.com\/profiles\/(\d{17,})/i);
  if (profileUrlMatch) return profileUrlMatch[1];

  return null;
};

const getSteamAuthUrl = () => {
  const params = new URLSearchParams({
    action: 'start',
    redirect_to: window.location.origin,
  });

  return `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/steam-auth?${params.toString()}`;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const syncProfileFromAuth = async (authUser: User, profile: any, resolvedUser: AuthUser) => {
    const updates: Record<string, string> = {};

    if (!normalizeSteamId(profile?.steam_id) && resolvedUser.steamId) {
      updates.steam_id = resolvedUser.steamId;
    }

    if (!profile?.username && resolvedUser.username) {
      updates.username = resolvedUser.username;
    }

    if (!profile?.avatar_url && resolvedUser.avatarUrl) {
      updates.avatar_url = resolvedUser.avatarUrl;
    }

    if (!profile?.user_id) {
      const insertPayload: Record<string, string> = { user_id: authUser.id };
      if (resolvedUser.username) insertPayload.username = resolvedUser.username;
      if (resolvedUser.avatarUrl) insertPayload.avatar_url = resolvedUser.avatarUrl;
      if (resolvedUser.steamId) insertPayload.steam_id = resolvedUser.steamId;

      const { error } = await supabase.from('profiles').insert(insertPayload as any);
      if (error && !error.message.toLowerCase().includes('duplicate')) {
        console.error('Profile insert sync error:', error);
      }
      return;
    }

    if (Object.keys(updates).length > 0) {
      const { error } = await supabase
        .from('profiles')
        .update(updates as any)
        .eq('user_id', authUser.id);

      if (error) {
        console.error('Profile sync error:', error);
      }
    }
  };

  const fetchProfile = async (authUser: User): Promise<AuthUser> => {
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', authUser.id)
      .maybeSingle();

    if (profileError) {
      console.error('Profile fetch error:', profileError);
    }

    const { data: roles, error: rolesError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', authUser.id);

    if (rolesError) {
      console.error('Role fetch error:', rolesError);
    }

    const metadata = authUser.user_metadata ?? {};
    const resolvedRoles = (roles ?? []).map((role) => String(role.role));
    const isAdmin = resolvedRoles.some((role) => ['admin', 'super_admin'].includes(role));

    const { data: walletData } = await supabase
      .from('wallet_accounts')
      .select('balance')
      .eq('user_id', authUser.id)
      .maybeSingle();

    const resolvedUser: AuthUser = {
      id: authUser.id,
      email: authUser.email ?? null,
      username:
        profile?.username ||
        metadata.username ||
        metadata.full_name ||
        metadata.name ||
        authUser.email?.split('@')[0] ||
        null,
      avatarUrl:
        profile?.avatar_url ||
        metadata.avatar_url ||
        metadata.picture ||
        metadata.avatar ||
        null,
      steamId:
        normalizeSteamId(profile?.steam_id) ||
        normalizeSteamId(metadata.steam_id) ||
        normalizeSteamId(authUser.email) ||
        null,
      balance: Number(walletData?.balance ?? profile?.balance) || 0,
      isAdmin,
      roles: resolvedRoles,
    };

    await syncProfileFromAuth(authUser, profile, resolvedUser);

    return resolvedUser;
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenHash = params.get('steam_token_hash');
    const type = params.get('steam_type') || 'magiclink';
    const steamError = params.get('steam_error');

    if (steamError) {
      toast.error(steamError);
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }

    if (tokenHash) {
      window.history.replaceState({}, '', window.location.pathname);

      supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: type as any,
      }).then(({ data, error }) => {
        if (error) {
          console.error('Steam OTP verify error:', error);
          toast.error('Steam нэвтрэлт амжилтгүй');
        } else if (data?.session) {
          toast.success('Steam-ээр амжилттай нэвтэрлээ!');
        }
      });
    }
  }, []);

  useEffect(() => {
    const hydrateUser = async (authUser: User | null) => {
      if (!authUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      const resolvedUser = await fetchProfile(authUser);
      setUser(resolvedUser);
      setLoading(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, sess) => {
      setSession(sess);
      setLoading(true);
      setTimeout(() => {
        hydrateUser(sess?.user ?? null);
      }, 0);
    });

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      hydrateUser(currentSession?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signUp = async (email: string, password: string, username: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username }, emailRedirectTo: window.location.origin },
    });
    if (error) throw error;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const signInWithSteam = () => {
    window.location.href = getSteamAuthUrl();
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signIn, signUp, signOut, signInWithSteam }}>
      {children}
    </AuthContext.Provider>
  );
};
