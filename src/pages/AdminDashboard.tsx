import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Layout from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { serverService, playerService } from '@/services/api';
import { supabase } from '@/integrations/supabase/client';
import { Shield, Users, Server, Crown, Activity, Settings, Lock, Loader2, Terminal, Send, Image, Plus, Trash2, Eye, EyeOff, Upload, RefreshCw, Map, UserX, RotateCcw, Pencil, X, Search, ShieldCheck, ShieldOff } from 'lucide-react';
import { toast } from 'sonner';
import AdminBillingPanel from '@/components/admin/AdminBillingPanel';
import AdminPaymentSettings from '@/components/admin/AdminPaymentSettings';

const quickCommands = [
  { label: 'Restart', command: 'quit', icon: RotateCcw, color: 'text-destructive' },
  { label: 'Change Map', command: 'changelevel ', icon: Map, color: 'text-secondary' },
  { label: 'Kick Player', command: 'kick ', icon: UserX, color: 'text-warning' },
  { label: 'Status', command: 'status', icon: Activity, color: 'text-primary' },
];

type AppRole = 'user' | 'vip' | 'admin' | 'super_admin' | 'moderator' | 'server_manager' | 'banner_manager';
const ROLE_OPTIONS: AppRole[] = ['admin', 'super_admin', 'moderator', 'server_manager', 'banner_manager', 'vip'];

interface ServerForm {
  name: string;
  ip: string;
  port: number;
  category: string;
  max_players: number;
  rcon_password: string;
  tags: string;
}

const emptyServerForm: ServerForm = { name: '', ip: '', port: 27015, category: 'casual', max_players: 20, rcon_password: '', tags: '' };

const AdminDashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'rcon' | 'servers' | 'banners' | 'billing' | 'payment_settings'>('overview');
  const [userSearch, setUserSearch] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<Record<string, AppRole>>({});
  const [rconServerId, setRconServerId] = useState('');
  const [rconCommand, setRconCommand] = useState('');
  const [rconLog, setRconLog] = useState<{ cmd: string; res: string; time: string }[]>([]);
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerLink, setBannerLink] = useState('');
  const [serverForm, setServerForm] = useState<ServerForm>(emptyServerForm);
  const [editingServerId, setEditingServerId] = useState<string | null>(null);
  const [showServerForm, setShowServerForm] = useState(false);

  const { data: servers = [] } = useQuery({
    queryKey: ['servers'],
    queryFn: async () => {
      const { data, error } = await supabase.from('servers').select('*').order('name');
      if (error) throw error;
      return data || [];
    },
    enabled: user?.isAdmin,
  });

  const { data: bans = [] } = useQuery({ queryKey: ['bans'], queryFn: playerService.getBans, enabled: user?.isAdmin });
  const { data: vipUsers = [] } = useQuery({ queryKey: ['vipUsers'], queryFn: playerService.getVipUsers, enabled: user?.isAdmin });
  const { data: stats } = useQuery({ queryKey: ['stats'], queryFn: playerService.getStats, enabled: user?.isAdmin });

  const { data: banners = [] } = useQuery({
    queryKey: ['banners'],
    queryFn: async () => {
      const { data, error } = await supabase.from('banners').select('*').order('sort_order');
      if (error) throw error;
      return data || [];
    },
    enabled: user?.isAdmin,
  });

  const { data: adminUsers = [], isLoading: adminUsersLoading, error: adminUsersError } = useQuery({
    queryKey: ['admin-users-directory'],
    queryFn: async () => {
      const rpc = await (supabase as any).rpc('list_admin_users');
      if (!rpc.error && Array.isArray(rpc.data)) {
        return rpc.data.map((item: any) => ({
          user_id: item.user_id,
          username: item.username,
          steam_id: item.steam_id,
          avatar_url: item.avatar_url,
          roles: (item.roles || ['user']).map((role: unknown) => String(role)) as AppRole[],
        }));
      }

      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, username, avatar_url, steam_id, created_at')
        .order('created_at', { ascending: false });
      if (profilesError) throw profilesError;

      const { data: rolesData } = await supabase.from('user_roles').select('user_id, role');
      const rolesByUser: Record<string, string[]> = {};
      (rolesData || []).forEach((row: any) => {
        const existing = rolesByUser[row.user_id] || [];
        existing.push(String(row.role));
        rolesByUser[row.user_id] = existing;
      });

      return (profiles || []).map((profile: any) => ({
        user_id: profile.user_id,
        username: profile.username,
        steam_id: profile.steam_id,
        avatar_url: profile.avatar_url,
        roles: (rolesByUser[profile.user_id] || ['user']) as AppRole[],
      }));
    },
    enabled: user?.isAdmin,
    staleTime: 30_000,
    retry: 1,
  });

  const currentUserRoles = useMemo(() => adminUsers.find((entry: any) => entry.user_id === user?.id)?.roles || user?.roles || [], [adminUsers, user?.id, user?.roles]);
  const isSuperAdmin = currentUserRoles.includes('super_admin');
  const grantableRoles = useMemo(() => (isSuperAdmin ? ROLE_OPTIONS : ROLE_OPTIONS.filter((role) => role !== 'super_admin')), [isSuperAdmin]);

  const filteredAdminUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return adminUsers.filter((entry: any) => {
      if (!q) return true;
      return [entry.username, entry.steam_id, entry.user_id].filter(Boolean).some((value: string) => value.toLowerCase().includes(q));
    });
  }, [adminUsers, userSearch]);

  const sendRcon = useMutation({
    mutationFn: async ({ serverId, command }: { serverId: string; command: string }) => serverService.rconCommand(serverId, command),
    onSuccess: (data, vars) => {
      setRconLog((prev) => [{ cmd: vars.command, res: data?.response || 'OK', time: new Date().toLocaleTimeString() }, ...prev]);
      setRconCommand('');
    },
    onError: (e: Error) => toast.error('RCON error: ' + e.message),
  });

  const uploadBanner = useMutation({
    mutationFn: async () => {
      if (!bannerFile) throw new Error('No file selected');
      const fileName = `${Date.now()}-${bannerFile.name}`;
      const { error: uploadError } = await supabase.storage.from('banners').upload(fileName, bannerFile);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('banners').getPublicUrl(fileName);
      const { error } = await supabase.from('banners').insert({ title: bannerTitle || null, image_url: publicUrl, link_url: bannerLink || null, is_active: true, sort_order: banners.length });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banners'] });
      toast.success('Banner uploaded!');
      setBannerTitle('');
      setBannerFile(null);
      setBannerLink('');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggleBanner = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase.from('banners').update({ is_active: !is_active }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['banners'] }),
  });

  const deleteBanner = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('banners').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banners'] });
      toast.success('Banner deleted');
    },
  });

  const grantRole = useMutation({
    mutationFn: async ({ targetUserId, role }: { targetUserId: string; role: AppRole }) => {
      const { error } = await (supabase as any).rpc('grant_user_role', { target_user_id: targetUserId, target_role: role });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users-directory'] });
      toast.success('Role амжилттай өглөө');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const revokeRole = useMutation({
    mutationFn: async ({ targetUserId, role }: { targetUserId: string; role: AppRole }) => {
      const { error } = await (supabase as any).rpc('revoke_user_role', { target_user_id: targetUserId, target_role: role });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users-directory'] });
      toast.success('Role амжилттай цуцлагдлаа');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const saveServer = useMutation({
    mutationFn: async () => {
      const payload = {
        name: serverForm.name,
        ip: serverForm.ip,
        port: serverForm.port,
        category: serverForm.category,
        max_players: serverForm.max_players,
        rcon_password: serverForm.rcon_password || null,
        tags: serverForm.tags ? serverForm.tags.split(',').map((tag) => tag.trim()) : [],
      };
      if (editingServerId) {
        const { error } = await supabase.from('servers').update(payload).eq('id', editingServerId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('servers').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['servers'] });
      toast.success(editingServerId ? 'Сервер шинэчлэгдсэн!' : 'Сервер нэмэгдсэн!');
      setShowServerForm(false);
      setEditingServerId(null);
      setServerForm(emptyServerForm);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteServer = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('servers').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['servers'] });
      toast.success('Сервер устгагдсан');
    },
  });

  const startEditServer = async (server: any) => {
    // Fetch rcon_password securely via admin function
    let rconPassword = '';
    try {
      const { data } = await supabase.rpc('get_server_rcon_password', { p_server_id: server.id });
      rconPassword = data || '';
    } catch {}
    setServerForm({
      name: server.name,
      ip: server.ip,
      port: server.port,
      category: server.category || 'casual',
      max_players: server.max_players || 20,
      rcon_password: rconPassword,
      tags: (server.tags || []).join(', '),
    });
    setEditingServerId(server.id);
    setShowServerForm(true);
  };

  if (authLoading) {
    return <Layout><div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></Layout>;
  }

  if (!user || !user.isAdmin) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <Lock className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="font-display font-bold text-2xl mb-2 text-foreground">Access Denied</h1>
          <p className="text-muted-foreground">You need admin privileges to access this page.</p>
        </div>
      </Layout>
    );
  }

  const tabs = [
    { id: 'overview' as const, label: 'Overview', icon: Activity },
    { id: 'users' as const, label: 'Admin Users', icon: Users },
    { id: 'rcon' as const, label: 'RCON Console', icon: Terminal },
    { id: 'servers' as const, label: 'Servers', icon: Server },
    { id: 'banners' as const, label: 'Banners', icon: Image },
    { id: 'billing' as const, label: 'Billing', icon: Crown },
    { id: 'payment_settings' as const, label: 'Payment Settings', icon: Settings },
  ];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display font-bold text-3xl flex items-center gap-3"><Settings className="h-8 w-8 text-primary" /> <span className="text-gradient">Admin</span> Dashboard</h1>
          <span className="px-3 py-1 rounded-full text-xs font-medium gradient-primary text-primary-foreground">Admin Access</span>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${activeTab === tab.id ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}>
              <tab.icon className="h-4 w-4" /> {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Players', value: stats?.totalPlayers?.toLocaleString() || '0', icon: Users, color: 'text-primary' },
                { label: 'Active Servers', value: servers.filter((server: any) => server.status === 'online').length, icon: Server, color: 'text-success' },
                { label: 'Active Bans', value: bans.filter((ban: any) => ban.is_active).length, icon: Shield, color: 'text-destructive' },
                { label: 'VIP Users', value: vipUsers.length, icon: Crown, color: 'text-secondary' },
              ].map((stat) => (
                <div key={stat.label} className="card-glossy p-5">
                  <stat.icon className={`h-5 w-5 mb-2 ${stat.color}`} />
                  <p className="font-display font-bold text-2xl text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="card-glossy p-6">
              <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                <div>
                  <h2 className="font-display font-semibold text-lg flex items-center gap-2 text-foreground"><Users className="h-5 w-5 text-primary" /> Admin Users</h2>
                  <p className="text-sm text-muted-foreground mt-1">Role сонгож grant/revoke хийж болно.</p>
                </div>
                <button onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-users-directory'] })} className="flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-lg text-xs font-medium hover:bg-border transition-colors">
                  <RefreshCw className="h-3.5 w-3.5" /> Refresh
                </button>
              </div>

              <div className="relative mb-4 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Username, Steam ID, UUID хайх..." className="w-full bg-muted rounded-lg px-10 py-2.5 text-sm outline-none text-foreground placeholder:text-muted-foreground" />
              </div>

              {adminUsersLoading && <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
              {adminUsersError && <div className="text-sm text-destructive">{(adminUsersError as Error).message}</div>}

              <div className="space-y-3">
                {filteredAdminUsers.map((profile: any) => {
                  const currentSelection = selectedRoles[profile.user_id] || (profile.roles.includes('admin') ? 'admin' : 'vip');
                  const canGrantRole = isSuperAdmin || currentSelection !== 'super_admin';
                  const canRevokeRole = isSuperAdmin || !['admin', 'super_admin'].includes(currentSelection);
                  const hasSelectedRole = profile.roles.includes(currentSelection);
                  return (
                    <div key={profile.user_id} className="flex items-center justify-between gap-3 p-4 bg-muted rounded-lg flex-wrap">
                      <div className="flex items-center gap-3 min-w-0">
                        {profile.avatar_url ? <img src={profile.avatar_url} alt={profile.username || 'user'} className="w-10 h-10 rounded-lg object-cover" /> : <div className="w-10 h-10 rounded-lg bg-background/70 flex items-center justify-center"><Users className="h-5 w-5 text-muted-foreground" /></div>}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-display font-semibold text-sm text-foreground truncate">{profile.username || 'Unnamed user'}</p>
                            {profile.roles.map((role: string) => (
                              <span key={role} className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${role === 'super_admin' ? 'bg-yellow-500/20 text-yellow-400' : role === 'admin' ? 'bg-primary/20 text-primary' : 'bg-muted-foreground/10 text-muted-foreground'}`}>{role}</span>
                            ))}
                            {profile.user_id === user?.id && <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-secondary/20 text-secondary">You</span>}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">Steam: {profile.steam_id || '—'} · {profile.user_id}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                        <select
                          value={currentSelection}
                          onChange={(e) => setSelectedRoles((prev) => ({ ...prev, [profile.user_id]: e.target.value as AppRole }))}
                          className="bg-background/70 border border-border rounded-lg px-3 py-1.5 text-xs text-foreground"
                        >
                          {grantableRoles.map((role) => <option key={role} value={role}>{role}</option>)}
                        </select>
                        <button
                          onClick={() => grantRole.mutate({ targetUserId: profile.user_id, role: currentSelection })}
                          disabled={grantRole.isPending || !canGrantRole || hasSelectedRole}
                          className="flex items-center gap-1.5 px-3 py-1.5 gradient-primary text-primary-foreground rounded-lg text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" /> Grant
                        </button>
                        <button
                          onClick={() => revokeRole.mutate({ targetUserId: profile.user_id, role: currentSelection })}
                          disabled={revokeRole.isPending || !canRevokeRole || !hasSelectedRole || (profile.user_id === user?.id && ['admin', 'super_admin'].includes(currentSelection))}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-destructive/10 text-destructive rounded-lg text-xs font-medium hover:bg-destructive/20 transition-colors disabled:opacity-50"
                        >
                          <ShieldOff className="h-3.5 w-3.5" /> Revoke
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'rcon' && (
          <div className="space-y-6">
            <div className="card-glossy p-6">
              <h2 className="font-display font-semibold text-lg mb-4 flex items-center gap-2 text-foreground"><Terminal className="h-5 w-5 text-primary" /> RCON Console</h2>
              <div className="mb-4">
                <label className="text-sm text-muted-foreground block mb-1">Select Server</label>
                <select value={rconServerId} onChange={(e) => setRconServerId(e.target.value)} className="w-full max-w-md bg-muted rounded-lg px-3 py-2.5 text-sm outline-none text-foreground">
                  <option value="">Choose a server...</option>
                  {servers.map((server: any) => <option key={server.id} value={server.id}>{server.name} ({server.ip}:{server.port})</option>)}
                </select>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {quickCommands.map((quickCommand) => (
                  <button key={quickCommand.label} onClick={() => {
                    if (quickCommand.command.endsWith(' ')) setRconCommand(quickCommand.command);
                    else if (rconServerId) sendRcon.mutate({ serverId: rconServerId, command: quickCommand.command });
                  }} disabled={!rconServerId} className="flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-lg text-xs font-medium hover:bg-border transition-colors disabled:opacity-50">
                    <quickCommand.icon className={`h-3.5 w-3.5 ${quickCommand.color}`} /> {quickCommand.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={rconCommand} onChange={(e) => setRconCommand(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && rconServerId && rconCommand && sendRcon.mutate({ serverId: rconServerId, command: rconCommand })} placeholder="Type RCON command..." className="flex-1 bg-muted rounded-lg px-4 py-2.5 text-sm outline-none text-foreground font-mono placeholder:text-muted-foreground focus:ring-1 focus:ring-primary" />
                <button onClick={() => rconServerId && rconCommand && sendRcon.mutate({ serverId: rconServerId, command: rconCommand })} disabled={!rconServerId || !rconCommand || sendRcon.isPending} className="gradient-primary text-primary-foreground px-4 py-2.5 rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2">
                  {sendRcon.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send
                </button>
              </div>
            </div>
            {rconLog.length > 0 && (
              <div className="card-glossy p-6">
                <h3 className="font-display font-semibold text-sm mb-3 text-foreground">Command Log</h3>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {rconLog.map((entry, index) => (
                    <div key={index} className="bg-muted rounded-lg p-3 font-mono text-xs">
                      <div className="flex items-center gap-2 mb-1"><span className="text-primary">$</span><span className="text-foreground">{entry.cmd}</span><span className="text-muted-foreground ml-auto">{entry.time}</span></div>
                      <pre className="text-muted-foreground whitespace-pre-wrap">{entry.res}</pre>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'servers' && (
          <div className="space-y-6">
            <div className="card-glossy p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-semibold text-lg flex items-center gap-2 text-foreground"><Server className="h-5 w-5 text-primary" /> Server Management</h2>
                <div className="flex gap-2">
                  <button onClick={() => queryClient.invalidateQueries({ queryKey: ['servers'] })} className="flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-lg text-xs font-medium hover:bg-border transition-colors"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
                  <button onClick={() => { setShowServerForm(true); setEditingServerId(null); setServerForm(emptyServerForm); }} className="flex items-center gap-1.5 px-3 py-1.5 gradient-primary text-primary-foreground rounded-lg text-xs font-medium hover:opacity-90 transition-opacity"><Plus className="h-3.5 w-3.5" /> Add Server</button>
                </div>
              </div>

              {showServerForm && (
                <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setShowServerForm(false)}>
                  <div className="w-full max-w-2xl card-glossy p-6 relative" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => setShowServerForm(false)} className="absolute top-4 right-4 p-2 bg-muted rounded-lg hover:bg-border"><X className="h-4 w-4" /></button>
                    <h3 className="font-display font-bold text-xl mb-6 text-foreground">{editingServerId ? 'Edit Server' : 'Add New Server'}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className="text-xs text-muted-foreground block mb-1">Name</label><input value={serverForm.name} onChange={(e) => setServerForm((prev) => ({ ...prev, name: e.target.value }))} className="w-full bg-muted rounded-lg px-3 py-2.5 text-sm" /></div>
                      <div><label className="text-xs text-muted-foreground block mb-1">IP Address</label><input value={serverForm.ip} onChange={(e) => setServerForm((prev) => ({ ...prev, ip: e.target.value }))} className="w-full bg-muted rounded-lg px-3 py-2.5 text-sm" /></div>
                      <div><label className="text-xs text-muted-foreground block mb-1">Port</label><input type="number" value={serverForm.port} onChange={(e) => setServerForm((prev) => ({ ...prev, port: parseInt(e.target.value, 10) || 27015 }))} className="w-full bg-muted rounded-lg px-3 py-2.5 text-sm" /></div>
                      <div><label className="text-xs text-muted-foreground block mb-1">Category</label><input value={serverForm.category} onChange={(e) => setServerForm((prev) => ({ ...prev, category: e.target.value }))} className="w-full bg-muted rounded-lg px-3 py-2.5 text-sm" /></div>
                      <div><label className="text-xs text-muted-foreground block mb-1">Max Players</label><input type="number" value={serverForm.max_players} onChange={(e) => setServerForm((prev) => ({ ...prev, max_players: parseInt(e.target.value, 10) || 20 }))} className="w-full bg-muted rounded-lg px-3 py-2.5 text-sm" /></div>
                      <div><label className="text-xs text-muted-foreground block mb-1">RCON Password</label><input value={serverForm.rcon_password} onChange={(e) => setServerForm((prev) => ({ ...prev, rcon_password: e.target.value }))} className="w-full bg-muted rounded-lg px-3 py-2.5 text-sm" /></div>
                      <div className="md:col-span-2"><label className="text-xs text-muted-foreground block mb-1">Tags (comma separated)</label><input value={serverForm.tags} onChange={(e) => setServerForm((prev) => ({ ...prev, tags: e.target.value }))} className="w-full bg-muted rounded-lg px-3 py-2.5 text-sm" /></div>
                    </div>
                    <div className="flex gap-3 mt-6 justify-end"><button onClick={() => setShowServerForm(false)} className="px-4 py-2 bg-muted rounded-lg text-sm font-semibold">Cancel</button><button onClick={() => saveServer.mutate()} disabled={saveServer.isPending} className="gradient-primary text-primary-foreground px-5 py-2 rounded-lg text-sm font-semibold">{saveServer.isPending ? 'Saving...' : 'Save'}</button></div>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {servers.map((server: any) => (
                  <div key={server.id} className="p-4 bg-muted rounded-lg flex items-center justify-between gap-4">
                    <div className="min-w-0"><p className="font-semibold text-sm text-foreground truncate">{server.name}</p><p className="text-xs text-muted-foreground">{server.ip}:{server.port} · {server.category || 'casual'} · max {server.max_players || 20}</p></div>
                    <div className="flex gap-2"><button onClick={() => startEditServer(server)} className="px-3 py-1.5 rounded-lg bg-background/70 text-xs font-medium flex items-center gap-1.5"><Pencil className="h-3.5 w-3.5" /> Edit</button><button onClick={() => deleteServer.mutate(server.id)} className="px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive text-xs font-medium flex items-center gap-1.5"><Trash2 className="h-3.5 w-3.5" /> Delete</button></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}


        {activeTab === 'billing' && (
          <AdminBillingPanel />
        )}

        {activeTab === 'payment_settings' && (
          <AdminPaymentSettings />
        )}

        {activeTab === 'banners' && (
          <div className="space-y-6">
            <div className="card-glossy p-6">
              <h2 className="font-display font-semibold text-lg mb-4 flex items-center gap-2 text-foreground"><Image className="h-5 w-5 text-primary" /> Banner Management</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div><label className="text-xs text-muted-foreground block mb-1">Title</label><input value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} className="w-full bg-muted rounded-lg px-3 py-2.5 text-sm" /></div>
                <div><label className="text-xs text-muted-foreground block mb-1">Link URL</label><input value={bannerLink} onChange={(e) => setBannerLink(e.target.value)} className="w-full bg-muted rounded-lg px-3 py-2.5 text-sm" /></div>
                <div className="md:col-span-2"><label className="text-xs text-muted-foreground block mb-1">Image</label><input type="file" accept="image/*" onChange={(e) => setBannerFile(e.target.files?.[0] || null)} className="w-full bg-muted rounded-lg px-3 py-2.5 text-sm" /></div>
              </div>
              <button onClick={() => uploadBanner.mutate()} disabled={!bannerFile || uploadBanner.isPending} className="mt-4 gradient-primary text-primary-foreground px-5 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 hover:opacity-90 disabled:opacity-50"><Upload className="h-4 w-4" /> Upload banner</button>
            </div>
            <div className="space-y-3">
              {banners.map((banner: any) => (
                <div key={banner.id} className="card-glossy p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0"><img src={banner.image_url} alt={banner.title || 'banner'} className="w-24 h-14 rounded-lg object-cover" /><div className="min-w-0"><p className="font-semibold text-sm text-foreground truncate">{banner.title || 'Untitled banner'}</p><p className="text-xs text-muted-foreground truncate">{banner.link_url || 'No link'}</p></div></div>
                  <div className="flex items-center gap-2"><button onClick={() => toggleBanner.mutate({ id: banner.id, is_active: banner.is_active })} className="px-3 py-1.5 rounded-lg bg-background/70 text-xs font-medium flex items-center gap-1.5">{banner.is_active ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} {banner.is_active ? 'Hide' : 'Show'}</button><button onClick={() => deleteBanner.mutate(banner.id)} className="px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive text-xs font-medium flex items-center gap-1.5"><Trash2 className="h-3.5 w-3.5" /> Delete</button></div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AdminDashboard;
