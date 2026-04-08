export interface User {
  id: string;
  steamId: string;
  username: string;
  avatar: string;
  role: 'user' | 'vip' | 'admin';
  balance: number;
  createdAt: string;
}

export interface Server {
  id: string;
  name: string;
  ip: string;
  port: number;
  map: string;
  currentPlayers: number;
  maxPlayers: number;
  status: 'online' | 'offline' | 'restarting';
  category: ServerCategory;
  tags: string[];
  imageUrl?: string;
  isFavorite?: boolean;
}

export type ServerCategory = 'casual' | 'match5v5' | 'retake' | 'special' | 'movement';

export interface Ban {
  id: string;
  steamId: string;
  playerName: string;
  avatar: string;
  reason: string;
  adminName: string;
  duration: string;
  bannedAt: string;
  expiresAt: string | null;
  isActive: boolean;
}

export interface Mute {
  id: string;
  steamId: string;
  playerName: string;
  avatar: string;
  reason: string;
  adminName: string;
  duration: string;
  mutedAt: string;
  expiresAt: string | null;
  type: 'voice' | 'chat' | 'both';
  isActive: boolean;
}

export interface VipUser {
  id: string;
  steamId: string;
  playerName: string;
  avatar: string;
  tier: 'bronze' | 'silver' | 'gold';
  expiresAt: string;
  totalPlaytime: number;
  kills: number;
  deaths: number;
}

export interface SkinLoadout {
  id: string;
  weaponName: string;
  skinName: string;
  wear: string;
  imageUrl: string;
  equipped: boolean;
}

export interface Rental {
  id: string;
  userId: string;
  serverName: string;
  duration: number;
  price: number;
  status: 'pending' | 'active' | 'expired';
  createdAt: string;
  expiresAt: string;
}

export interface Payment {
  id: string;
  userId: string;
  amount: number;
  method: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

export interface StatsOverview {
  totalPlayers: number;
  playersWeek: number;
  playersToday: number;
  vipPlayers: number;
  totalBans: number;
  totalMuted: number;
}
