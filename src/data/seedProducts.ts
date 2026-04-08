import type { ProductType } from '@/types/billing';

export interface SeedProduct {
  code: string;
  name: string;
  description: string;
  type: ProductType;
  price: number;
  currency: string;
  duration_value?: number;
  duration_unit?: string;
  benefits?: string[];
  badge?: string;
  popular?: boolean;
}

export const SEED_PRODUCTS: SeedProduct[] = [
  // VIP
  { code: 'vip-7d', name: 'VIP 7 Days', description: 'VIP access for 7 days with queue priority, exclusive skins, and custom tag.', type: 'vip', price: 5000, currency: 'MNT', duration_value: 7, duration_unit: 'days', benefits: ['Queue priority', 'VIP tag in-game', 'Access VIP skins', 'Reserved slots'], badge: '🥉' },
  { code: 'vip-30d', name: 'VIP 30 Days', description: 'Full month VIP with all benefits. Best value for regular players.', type: 'vip', price: 15000, currency: 'MNT', duration_value: 30, duration_unit: 'days', benefits: ['Queue priority', 'VIP tag in-game', 'Access VIP skins', 'Reserved slots', 'Custom sprays', 'Bonus coins'], badge: '🥈', popular: true },
  { code: 'vip-90d', name: 'VIP 90 Days', description: '3-month VIP subscription at a discounted rate. Premium experience.', type: 'vip', price: 35000, currency: 'MNT', duration_value: 90, duration_unit: 'days', benefits: ['All 30-day benefits', 'Exclusive gold tag', 'Priority support', 'Early event access', 'Monthly bonus coins'], badge: '🥇' },

  // Server Rental
  { code: 'srv-1h', name: 'Private Server 1 Hour', description: 'Rent a private CS2 server for 1 hour with full admin control.', type: 'server_rental', price: 3000, currency: 'MNT', duration_value: 1, duration_unit: 'hours', benefits: ['Full admin control', 'Password protection', 'Custom map rotation'] },
  { code: 'srv-3h', name: 'Private Server 3 Hours', description: 'Extended 3-hour rental perfect for scrims and team practice.', type: 'server_rental', price: 7000, currency: 'MNT', duration_value: 3, duration_unit: 'hours', benefits: ['Full admin control', 'Password protection', 'Custom map rotation', 'GOTV recording'], popular: true },
  { code: 'srv-5h', name: 'Private Server 5 Hours', description: '5-hour rental for longer sessions and mini-tournaments.', type: 'server_rental', price: 10000, currency: 'MNT', duration_value: 5, duration_unit: 'hours', benefits: ['Full admin control', 'Password protection', 'Custom settings', 'GOTV recording', 'Priority support'] },
  { code: 'srv-1d', name: 'Private Server 1 Day', description: 'Full 24-hour server access for events and tournaments.', type: 'server_rental', price: 20000, currency: 'MNT', duration_value: 24, duration_unit: 'hours', benefits: ['Everything in 5h', 'Dedicated resources', 'Custom plugins'] },

  // Tournament
  { code: 'tourney-solo', name: 'Solo Tournament Entry', description: 'Register for the next solo/1v1 tournament.', type: 'tournament', price: 5000, currency: 'MNT', benefits: ['Tournament entry', 'Prize pool share', 'Ranked placement'] },
  { code: 'tourney-team', name: 'Team Tournament Entry', description: 'Register your team of 5 for the upcoming 5v5 tournament.', type: 'tournament', price: 20000, currency: 'MNT', benefits: ['Team entry (5 players)', 'Prize pool share', 'Custom team banner', 'GOTV coverage'] },

  // Top-Up
  { code: 'topup-5k', name: '5,000₮ Coins', description: 'Add 5,000₮ to your wallet balance.', type: 'topup', price: 5000, currency: 'MNT' },
  { code: 'topup-10k', name: '10,000₮ Coins', description: 'Add 10,000₮ to your wallet. +500₮ bonus!', type: 'topup', price: 10000, currency: 'MNT', benefits: ['+500₮ bonus coins'] },
  { code: 'topup-25k', name: '25,000₮ Coins', description: 'Add 25,000₮ to your wallet. +2,000₮ bonus!', type: 'topup', price: 25000, currency: 'MNT', benefits: ['+2,000₮ bonus coins'], popular: true },
  { code: 'topup-50k', name: '50,000₮ Coins', description: 'Add 50,000₮ to your wallet. +5,000₮ bonus!', type: 'topup', price: 50000, currency: 'MNT', benefits: ['+5,000₮ bonus coins'] },

  // Premium Unlocks
  { code: 'unlock-knife-7d', name: 'Knife Pack Access (7 Days)', description: 'Unlock all knife skins for 7 days.', type: 'premium_unlock', price: 8000, currency: 'MNT', duration_value: 7, duration_unit: 'days', benefits: ['All knife skins', 'Unlimited switching'] },
  { code: 'unlock-glove-7d', name: 'Glove Pack Access (7 Days)', description: 'Unlock all glove skins for 7 days.', type: 'premium_unlock', price: 8000, currency: 'MNT', duration_value: 7, duration_unit: 'days', benefits: ['All glove skins', 'Unlimited switching'] },
  { code: 'unlock-full-30d', name: 'Full Skin Pack (30 Days)', description: 'Access all skins including knives, gloves, and agents for 30 days.', type: 'premium_unlock', price: 25000, currency: 'MNT', duration_value: 30, duration_unit: 'days', benefits: ['All weapon skins', 'All knives', 'All gloves', 'All agents'], popular: true },
];

export const PRODUCT_TYPE_LABELS: Record<string, string> = {
  vip: 'VIP Membership',
  server_rental: 'Server Rental',
  tournament: 'Tournament',
  topup: 'Coin Top-Up',
  premium_unlock: 'Premium Unlock',
};

export const PRODUCT_TYPE_ICONS: Record<string, string> = {
  vip: '👑',
  server_rental: '🖥️',
  tournament: '🏆',
  topup: '💰',
  premium_unlock: '✨',
};
