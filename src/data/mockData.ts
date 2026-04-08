import { Server, Ban, Mute, VipUser, StatsOverview, Rental, SkinLoadout } from '@/types';

export const statsOverview: StatsOverview = {
  totalPlayers: 24853,
  playersWeek: 3421,
  playersToday: 487,
  vipPlayers: 312,
  totalBans: 1893,
  totalMuted: 642,
};

export const servers: Server[] = [
  { id: '1', name: 'MGA Casual #1 - Dust2/Mirage', ip: '45.62.160.1', port: 27015, map: 'de_dust2', currentPlayers: 18, maxPlayers: 20, status: 'online', category: 'casual', tags: ['Competitive Maps', '128 Tick'], isFavorite: true },
  { id: '2', name: 'MGA Casual #2 - Active Duty', ip: '45.62.160.2', port: 27015, map: 'de_mirage', currentPlayers: 14, maxPlayers: 20, status: 'online', category: 'casual', tags: ['Active Duty'] },
  { id: '3', name: 'MGA Match 5v5 #1', ip: '45.62.160.3', port: 27015, map: 'de_inferno', currentPlayers: 10, maxPlayers: 10, status: 'online', category: 'match5v5', tags: ['Competitive', '128 Tick', 'Knife Round'] },
  { id: '4', name: 'MGA Retake #1', ip: '45.62.160.4', port: 27015, map: 'de_ancient', currentPlayers: 7, maxPlayers: 12, status: 'online', category: 'retake', tags: ['Retake', '128 Tick'] },
  { id: '5', name: 'MGA Surf - Beginner', ip: '45.62.160.5', port: 27015, map: 'surf_beginner', currentPlayers: 12, maxPlayers: 32, status: 'online', category: 'movement', tags: ['Surf', 'Timer'] },
  { id: '6', name: 'MGA HNS - Hide & Seek', ip: '45.62.160.6', port: 27015, map: 'hns_floppytown', currentPlayers: 8, maxPlayers: 16, status: 'online', category: 'movement', tags: ['HNS', 'Fun'] },
  { id: '7', name: 'MGA Private - Rent #1', ip: '45.62.160.7', port: 27015, map: 'de_nuke', currentPlayers: 0, maxPlayers: 10, status: 'offline', category: 'special', tags: ['Private', 'Rental'] },
  { id: '8', name: 'MGA Match 5v5 #2', ip: '45.62.160.8', port: 27015, map: 'de_overpass', currentPlayers: 8, maxPlayers: 10, status: 'online', category: 'match5v5', tags: ['Competitive', '128 Tick'] },
];

export const bans: Ban[] = [
  { id: '1', steamId: 'STEAM_0:1:12345', playerName: 'Ch34terBoy', avatar: '', reason: 'Aimbot / Wallhack', adminName: 'Admin_MGA', duration: 'Permanent', bannedAt: '2026-04-01', expiresAt: null, isActive: true },
  { id: '2', steamId: 'STEAM_0:0:67890', playerName: 'ToxicPlayer99', avatar: '', reason: 'Griefing / Team damage', adminName: 'Mod_Alex', duration: '7 days', bannedAt: '2026-04-03', expiresAt: '2026-04-10', isActive: true },
  { id: '3', steamId: 'STEAM_0:1:11223', playerName: 'SpamBot', avatar: '', reason: 'Advertising / Spam', adminName: 'Admin_MGA', duration: '30 days', bannedAt: '2026-03-20', expiresAt: '2026-04-19', isActive: true },
  { id: '4', steamId: 'STEAM_0:0:44556', playerName: 'WallBanger', avatar: '', reason: 'Suspicious movement', adminName: 'Mod_Jake', duration: '14 days', bannedAt: '2026-03-15', expiresAt: '2026-03-29', isActive: false },
];

export const mutes: Mute[] = [
  { id: '1', steamId: 'STEAM_0:1:99887', playerName: 'MicSpammer', avatar: '', reason: 'Excessive mic spam', adminName: 'Mod_Alex', duration: '24h', mutedAt: '2026-04-04', expiresAt: '2026-04-05', type: 'voice', isActive: true },
  { id: '2', steamId: 'STEAM_0:0:55443', playerName: 'FloodChat', avatar: '', reason: 'Chat flood / Spam', adminName: 'Admin_MGA', duration: '7 days', mutedAt: '2026-04-02', expiresAt: '2026-04-09', type: 'chat', isActive: true },
  { id: '3', steamId: 'STEAM_0:1:22110', playerName: 'ToxicTalker', avatar: '', reason: 'Hate speech', adminName: 'Mod_Jake', duration: 'Permanent', mutedAt: '2026-03-28', expiresAt: null, type: 'both', isActive: true },
];

export const vipUsers: VipUser[] = [
  { id: '1', steamId: 'STEAM_0:1:10001', playerName: 'ProSniper', avatar: '', tier: 'gold', expiresAt: '2026-12-31', totalPlaytime: 2450, kills: 48230, deaths: 22100 },
  { id: '2', steamId: 'STEAM_0:0:10002', playerName: 'HeadshotKing', avatar: '', tier: 'gold', expiresAt: '2026-08-15', totalPlaytime: 1890, kills: 35600, deaths: 18400 },
  { id: '3', steamId: 'STEAM_0:1:10003', playerName: 'RushB_Master', avatar: '', tier: 'silver', expiresAt: '2026-06-30', totalPlaytime: 1200, kills: 21000, deaths: 15200 },
  { id: '4', steamId: 'STEAM_0:0:10004', playerName: 'SmokeExpert', avatar: '', tier: 'silver', expiresAt: '2026-07-20', totalPlaytime: 980, kills: 18500, deaths: 13800 },
  { id: '5', steamId: 'STEAM_0:1:10005', playerName: 'NewbieStar', avatar: '', tier: 'bronze', expiresAt: '2026-05-15', totalPlaytime: 340, kills: 5200, deaths: 6100 },
];

export const rentals: Rental[] = [
  { id: '1', userId: '1', serverName: 'Private Server - 5v5', duration: 24, price: 5.00, status: 'active', createdAt: '2026-04-04', expiresAt: '2026-04-05' },
  { id: '2', userId: '2', serverName: 'Private Server - 10v10', duration: 72, price: 12.00, status: 'active', createdAt: '2026-04-02', expiresAt: '2026-04-05' },
];

export const skinLoadouts: SkinLoadout[] = [
  { id: '1', weaponName: 'AK-47', skinName: 'Neon Rider', wear: 'Factory New', imageUrl: '', equipped: true },
  { id: '2', weaponName: 'M4A4', skinName: 'Howl', wear: 'Minimal Wear', imageUrl: '', equipped: true },
  { id: '3', weaponName: 'AWP', skinName: 'Dragon Lore', wear: 'Field-Tested', imageUrl: '', equipped: false },
  { id: '4', weaponName: 'USP-S', skinName: 'Kill Confirmed', wear: 'Factory New', imageUrl: '', equipped: true },
  { id: '5', weaponName: 'Glock-18', skinName: 'Fade', wear: 'Factory New', imageUrl: '', equipped: false },
  { id: '6', weaponName: 'Desert Eagle', skinName: 'Blaze', wear: 'Factory New', imageUrl: '', equipped: true },
];

export const categoryLabels: Record<string, string> = {
  all: 'All Servers',
  casual: 'Casual Public',
  match5v5: 'Match 5x5',
  retake: 'Retake',
  special: 'Special / Rent / Private',
  movement: 'Movement / Surf / HNS',
};
