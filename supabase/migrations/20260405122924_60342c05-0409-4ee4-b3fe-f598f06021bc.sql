
-- Create roles enum
CREATE TYPE public.app_role AS ENUM ('user', 'vip', 'admin');

-- Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checks
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  steam_id TEXT UNIQUE,
  username TEXT,
  avatar_url TEXT,
  balance NUMERIC(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Servers table
CREATE TABLE public.servers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  ip TEXT NOT NULL,
  port INTEGER NOT NULL DEFAULT 27015,
  map TEXT DEFAULT 'de_dust2',
  current_players INTEGER DEFAULT 0,
  max_players INTEGER DEFAULT 20,
  status TEXT DEFAULT 'offline' CHECK (status IN ('online', 'offline', 'restarting')),
  category TEXT DEFAULT 'casual' CHECK (category IN ('casual', 'match5v5', 'retake', 'special', 'movement')),
  tags TEXT[] DEFAULT '{}',
  image_url TEXT,
  rcon_password TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.servers ENABLE ROW LEVEL SECURITY;

-- Bans table
CREATE TABLE public.bans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  steam_id TEXT NOT NULL,
  player_name TEXT NOT NULL,
  avatar TEXT,
  reason TEXT NOT NULL,
  admin_name TEXT NOT NULL,
  duration TEXT NOT NULL,
  banned_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.bans ENABLE ROW LEVEL SECURITY;

-- Mutes table
CREATE TABLE public.mutes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  steam_id TEXT NOT NULL,
  player_name TEXT NOT NULL,
  avatar TEXT,
  reason TEXT NOT NULL,
  admin_name TEXT NOT NULL,
  duration TEXT NOT NULL,
  muted_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ,
  type TEXT DEFAULT 'both' CHECK (type IN ('voice', 'chat', 'both')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.mutes ENABLE ROW LEVEL SECURITY;

-- VIP users table
CREATE TABLE public.vip_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  steam_id TEXT NOT NULL,
  player_name TEXT NOT NULL,
  avatar TEXT,
  tier TEXT DEFAULT 'bronze' CHECK (tier IN ('bronze', 'silver', 'gold')),
  expires_at TIMESTAMPTZ NOT NULL,
  total_playtime INTEGER DEFAULT 0,
  kills INTEGER DEFAULT 0,
  deaths INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.vip_users ENABLE ROW LEVEL SECURITY;

-- Rentals table
CREATE TABLE public.rentals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  server_name TEXT NOT NULL,
  duration INTEGER NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'expired')),
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);
ALTER TABLE public.rentals ENABLE ROW LEVEL SECURITY;

-- Skin loadouts table
CREATE TABLE public.skin_loadouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  weapon_name TEXT NOT NULL,
  skin_name TEXT NOT NULL,
  wear TEXT NOT NULL,
  image_url TEXT,
  equipped BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.skin_loadouts ENABLE ROW LEVEL SECURITY;

-- Payments table
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  amount NUMERIC(10,2) NOT NULL,
  method TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Server favorites table
CREATE TABLE public.server_favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  server_id UUID REFERENCES public.servers(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, server_id)
);
ALTER TABLE public.server_favorites ENABLE ROW LEVEL SECURITY;

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_servers_updated_at BEFORE UPDATE ON public.servers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, username, avatar_url)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'username', NEW.email), NEW.raw_user_meta_data->>'avatar_url');
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RLS Policies

-- user_roles: users can read their own roles
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- profiles: public read, own write
CREATE POLICY "Profiles viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- servers: public read, admin write
CREATE POLICY "Servers viewable by everyone" ON public.servers FOR SELECT USING (true);
CREATE POLICY "Admins can manage servers" ON public.servers FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- bans: public read, admin write
CREATE POLICY "Bans viewable by everyone" ON public.bans FOR SELECT USING (true);
CREATE POLICY "Admins can manage bans" ON public.bans FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- mutes: public read, admin write
CREATE POLICY "Mutes viewable by everyone" ON public.mutes FOR SELECT USING (true);
CREATE POLICY "Admins can manage mutes" ON public.mutes FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- vip_users: public read, admin write
CREATE POLICY "VIP users viewable by everyone" ON public.vip_users FOR SELECT USING (true);
CREATE POLICY "Admins can manage VIP users" ON public.vip_users FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- rentals: own read, own create
CREATE POLICY "Users can view own rentals" ON public.rentals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create rentals" ON public.rentals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage rentals" ON public.rentals FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- skin_loadouts: own access
CREATE POLICY "Users can view own skins" ON public.skin_loadouts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own skins" ON public.skin_loadouts FOR ALL USING (auth.uid() = user_id);

-- payments: own read, own create
CREATE POLICY "Users can view own payments" ON public.payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create payments" ON public.payments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage payments" ON public.payments FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- server_favorites: own access
CREATE POLICY "Users can view own favorites" ON public.server_favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own favorites" ON public.server_favorites FOR ALL USING (auth.uid() = user_id);
