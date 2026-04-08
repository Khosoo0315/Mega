import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { User, Save, Loader2, LogIn, Gamepad2, Clock, Crosshair, Shield, Crown, Swords, Paintbrush, Sword, Hand, UserCircle } from 'lucide-react';
import { toast } from 'sonner';
import { skinsApi, PlayerResponse, KNIFE_OPTIONS, GLOVE_OPTIONS } from '@/services/skinsApi';

const Profile = () => {
  const { user, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [steamId, setSteamId] = useState('');
  const [username, setUsername] = useState('');
  const [editing, setEditing] = useState(false);

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: vipData, isLoading: vipLoading } = useQuery({
    queryKey: ['my-vip', profile?.steam_id],
    queryFn: async () => {
      if (!profile?.steam_id) return null;
      const { data } = await supabase.from('vip_users').select('*').eq('steam_id', profile.steam_id).single();
      return data;
    },
    enabled: !!profile?.steam_id,
  });

  // Skin summary from WeaponPaints API
  const playerSteamId = user?.steamId || profile?.steam_id;
  const { data: wpData } = useQuery<PlayerResponse>({
    queryKey: ['wp-player-summary', playerSteamId],
    queryFn: () => skinsApi.getPlayer(playerSteamId!),
    enabled: !!playerSteamId,
    retry: 1,
    staleTime: 60_000,
  });

  const updateProfile = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Not logged in');
      const updates: Record<string, string> = {};
      if (steamId) updates.steam_id = steamId;
      if (username) updates.username = username;
      const { error } = await supabase.from('profiles').update(updates).eq('user_id', user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Profile updated!');
      setEditing(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const startEdit = () => {
    setSteamId(profile?.steam_id || '');
    setUsername(profile?.username || user?.username || '');
    setEditing(true);
  };

  const isLoading = authLoading || profileLoading;

  if (!authLoading && !user) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <LogIn className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="font-display font-bold text-2xl mb-2 text-foreground">Sign In Required</h1>
          <p className="text-muted-foreground">Please sign in to view your profile.</p>
        </div>
      </Layout>
    );
  }

  const displayName = profile?.username || user?.username || user?.email || 'Player';
  const avatarUrl = user?.avatarUrl || profile?.avatar_url;
  const displaySteamId = profile?.steam_id || user?.steamId;
  const hasStats = vipData && (vipData.kills || vipData.deaths || vipData.total_playtime);

  const knifeSummary = wpData?.knife?.[0]
    ? KNIFE_OPTIONS.find(k => k.id === wpData.knife[0].knife)?.name || wpData.knife[0].knife
    : null;
  const gloveSummary = wpData?.gloves?.[0]
    ? GLOVE_OPTIONS.find(g => g.defindex === wpData.gloves[0].weapon_defindex)?.name || `#${wpData.gloves[0].weapon_defindex}`
    : null;
  const agentSummary = wpData?.agents ? `CT: ${wpData.agents.agent_ct || 'Default'} / T: ${wpData.agents.agent_t || 'Default'}` : null;
  const skinCount = wpData?.skins?.length || 0;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <h1 className="font-display font-bold text-2xl sm:text-3xl mb-6 sm:mb-8 flex items-center gap-3">
          <User className="h-7 w-7 sm:h-8 sm:w-8 text-primary" /> <span className="text-gradient">Profile</span>
        </h1>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading profile...</p>
          </div>
        ) : (
          <>
            {/* Profile Card */}
            <div className="card-glossy p-4 sm:p-6 mb-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={displayName} className="w-20 h-20 rounded-xl object-cover border-2 border-primary/30 shrink-0" />
                ) : (
                  <div className="w-20 h-20 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground text-3xl font-display font-bold shrink-0">
                    {displayName[0].toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0 text-center sm:text-left w-full">
                  {editing ? (
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">Username</label>
                        <input value={username} onChange={e => setUsername(e.target.value)}
                          className="w-full bg-muted rounded-lg px-3 py-2 text-sm outline-none text-foreground focus:ring-1 focus:ring-primary" />
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">Steam ID (STEAM_X:X:XXXXXXXX or 76561...)</label>
                        <input value={steamId} onChange={e => setSteamId(e.target.value)} placeholder="STEAM_0:1:12345678"
                          className="w-full bg-muted rounded-lg px-3 py-2 text-sm outline-none text-foreground font-mono focus:ring-1 focus:ring-primary placeholder:text-muted-foreground" />
                      </div>
                      <div className="flex gap-2 justify-center sm:justify-start">
                        <button onClick={() => updateProfile.mutate()} disabled={updateProfile.isPending}
                          className="gradient-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50 flex items-center gap-2">
                          {updateProfile.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save
                        </button>
                        <button onClick={() => setEditing(false)} className="bg-muted text-muted-foreground px-4 py-2 rounded-lg text-sm hover:text-foreground">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                        <h2 className="font-display font-bold text-xl text-foreground">{displayName}</h2>
                        {user?.isAdmin && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-primary/20 text-primary border border-primary/30 uppercase tracking-wider">Admin</span>
                        )}
                        {vipData?.tier && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-secondary/20 text-secondary border border-secondary/30 uppercase tracking-wider">VIP {vipData.tier}</span>
                        )}
                      </div>
                      {user?.email && !user.email.endsWith('@steam.local') && (
                        <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
                      )}
                      {displaySteamId && (
                        <p className="text-xs text-muted-foreground font-mono mt-1 flex items-center gap-1 justify-center sm:justify-start">
                          <Gamepad2 className="h-3 w-3" /> {displaySteamId}
                        </p>
                      )}
                      <button onClick={startEdit} className="mt-3 px-3 py-1.5 bg-muted text-sm rounded-lg text-muted-foreground hover:text-foreground transition-colors">Edit Profile</button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
              <div className="card-glossy p-3 sm:p-4 text-center">
                <Crown className="h-5 w-5 text-secondary mx-auto mb-2" />
                <p className="font-display font-bold text-lg text-foreground">
                  {vipData?.tier ? vipData.tier.toUpperCase() : <span className="text-muted-foreground text-sm">No VIP</span>}
                </p>
                <p className="text-xs text-muted-foreground">VIP Tier</p>
              </div>
              <div className="card-glossy p-3 sm:p-4 text-center">
                <Crosshair className="h-5 w-5 text-primary mx-auto mb-2" />
                <p className="font-display font-bold text-lg text-foreground">
                  {hasStats ? (vipData.kills ?? 0).toLocaleString() : <span className="text-muted-foreground text-sm">No stats yet</span>}
                </p>
                <p className="text-xs text-muted-foreground">Kills</p>
              </div>
              <div className="card-glossy p-3 sm:p-4 text-center">
                <Shield className="h-5 w-5 text-destructive mx-auto mb-2" />
                <p className="font-display font-bold text-lg text-foreground">
                  {hasStats ? (vipData.deaths ?? 0).toLocaleString() : <span className="text-muted-foreground text-sm">No stats yet</span>}
                </p>
                <p className="text-xs text-muted-foreground">Deaths</p>
              </div>
              <div className="card-glossy p-3 sm:p-4 text-center">
                <Clock className="h-5 w-5 text-success mx-auto mb-2" />
                <p className="font-display font-bold text-lg text-foreground">
                  {hasStats ? `${vipData.total_playtime ?? 0}h` : <span className="text-muted-foreground text-sm">No stats yet</span>}
                </p>
                <p className="text-xs text-muted-foreground">Playtime</p>
              </div>
            </div>

            {/* K/D Ratio */}
            {hasStats && vipData.kills != null && vipData.deaths != null && (
              <div className="card-glossy p-4 mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Swords className="h-5 w-5 text-primary" />
                  <span className="text-sm text-muted-foreground">K/D Ratio</span>
                </div>
                <span className="font-display font-bold text-lg text-foreground">
                  {vipData.deaths > 0 ? (vipData.kills / vipData.deaths).toFixed(2) : vipData.kills > 0 ? '∞' : '0.00'}
                </span>
              </div>
            )}

            {/* Skin Storage Summary */}
            <div className="card-glossy p-4 sm:p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-lg text-foreground flex items-center gap-2">
                  <Paintbrush className="h-5 w-5 text-primary" /> CS2 Skin Storage
                </h3>
                <Link to="/skins" className="gradient-primary text-primary-foreground px-3 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90">
                  Skin Changer →
                </Link>
              </div>
              {playerSteamId ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-muted rounded-lg p-3 text-center">
                    <Sword className="h-4 w-4 mx-auto mb-1 text-primary" />
                    <p className="text-xs text-muted-foreground">Knife</p>
                    <p className="text-sm font-semibold text-foreground truncate">{knifeSummary || 'Default'}</p>
                  </div>
                  <div className="bg-muted rounded-lg p-3 text-center">
                    <Hand className="h-4 w-4 mx-auto mb-1 text-primary" />
                    <p className="text-xs text-muted-foreground">Gloves</p>
                    <p className="text-sm font-semibold text-foreground truncate">{gloveSummary || 'Default'}</p>
                  </div>
                  <div className="bg-muted rounded-lg p-3 text-center">
                    <UserCircle className="h-4 w-4 mx-auto mb-1 text-primary" />
                    <p className="text-xs text-muted-foreground">Agents</p>
                    <p className="text-sm font-semibold text-foreground truncate">{agentSummary || 'Default'}</p>
                  </div>
                  <div className="bg-muted rounded-lg p-3 text-center">
                    <Crosshair className="h-4 w-4 mx-auto mb-1 text-primary" />
                    <p className="text-xs text-muted-foreground">Skins</p>
                    <p className="text-sm font-semibold text-foreground">{skinCount}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Steam ID холбогдсон үед skin мэдээлэл харагдана.</p>
              )}
            </div>

            {/* Account Info */}
            <div className="card-glossy p-4 sm:p-6">
              <h3 className="font-display font-semibold text-lg text-foreground mb-4">Account Info</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Balance</span>
                  <span className="text-foreground font-semibold">{Number(user?.balance || profile?.balance || 0).toLocaleString()}₮</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Saved Skins</span>
                  <span className="text-foreground font-semibold">{skinCount}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Steam Linked</span>
                  <span className={`font-semibold ${displaySteamId ? 'text-success' : 'text-destructive'}`}>
                    {displaySteamId ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Member Since</span>
                  <span className="text-foreground">{profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : '-'}</span>
                </div>
              </div>
            </div>

            {!displaySteamId && (
              <div className="card-glossy p-4 mt-6 border border-secondary/30">
                <p className="text-sm text-muted-foreground">
                  <span className="text-secondary font-semibold">⚠️ Steam ID шаардлагатай:</span> Skin changer болон тоглоомын статистик ажиллахын тулд Steam-ээр нэвтэрнэ үү эсвэл профайл хэсэгт Steam ID-аа оруулна уу.
                </p>
              </div>
            )}

            {displaySteamId && !vipLoading && !hasStats && (
              <div className="card-glossy p-6 mt-6 text-center">
                <Swords className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">Тоглоомын статистик олдсонгүй. Серверт тоглож эхлэхэд статистик энд харагдана.</p>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default Profile;
