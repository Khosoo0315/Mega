import { supabase } from '@/integrations/supabase/client';



export const serverService = {
  getServers: async () => {
    const { data, error } = await supabase
      .from('servers')
      .select('id, name, ip, port, map, current_players, max_players, status, category, tags, image_url, created_at, updated_at')
      .order('name');
    if (error) throw error;
    return data || [];
  },

  queryLiveStatus: async () => {
    const { data, error } = await supabase.functions.invoke('cs2-server-query');
    if (error) throw error;
    return data;
  },

  rconCommand: async (serverId: string, command: string) => {
    const { data, error } = await supabase.functions.invoke('cs2-rcon', {
      body: { serverId, command },
    });
    if (error) throw error;
    return data;
  },
};

export const playerService = {
  getBans: async () => {
    const { data, error } = await supabase.from('bans').select('*').order('banned_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },
  getMutes: async () => {
    const { data, error } = await supabase.from('mutes').select('*').order('muted_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },
  getVipUsers: async () => {
    const { data, error } = await supabase.from('vip_users').select('*').order('kills', { ascending: false });
    if (error) throw error;
    return data || [];
  },
  getSkins: async (userId: string) => {
    const { data, error } = await supabase.from('skin_loadouts').select('*').eq('user_id', userId);
    if (error) throw error;
    return data || [];
  },
  getStats: async () => {
    const [
      { count: totalPlayers },
      { count: vipPlayers },
      { count: totalBans },
      { count: totalMuted },
    ] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('vip_users').select('*', { count: 'exact', head: true }),
      supabase.from('bans').select('*', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('mutes').select('*', { count: 'exact', head: true }).eq('is_active', true),
    ]);
    return {
      totalPlayers: totalPlayers || 0,
      playersWeek: 0,
      playersToday: 0,
      vipPlayers: vipPlayers || 0,
      totalBans: totalBans || 0,
      totalMuted: totalMuted || 0,
    };
  },
};

export const rentalService = {
  createRental: async (serverName: string, duration: number, price: number) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + duration);

    const { data, error } = await supabase.from('rentals').insert({
      user_id: user.id,
      server_name: serverName,
      duration,
      price,
      expires_at: expiresAt.toISOString(),
      status: 'active',
    }).select().single();
    if (error) throw error;
    return data;
  },
  getRentals: async () => {
    const { data, error } = await supabase.from('rentals').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },
};

export const favoriteService = {
  getFavorites: async () => {
    const { data, error } = await supabase.from('server_favorites').select('server_id');
    if (error) throw error;
    return (data || []).map(f => f.server_id);
  },
  toggle: async (serverId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data: existing } = await supabase
      .from('server_favorites')
      .select('id')
      .eq('user_id', user.id)
      .eq('server_id', serverId)
      .single();

    if (existing) {
      await supabase.from('server_favorites').delete().eq('id', existing.id);
      return false;
    } else {
      await supabase.from('server_favorites').insert({ user_id: user.id, server_id: serverId });
      return true;
    }
  },
};
