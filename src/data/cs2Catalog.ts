// ─── CS2 Inventory Catalog Data ──────────────────────────────
// Centralized catalog for weapons, knives, gloves, agents, music kits, coins

const IMG_BASE = '/placeholder.svg';

// ─── Weapon Categories ──────────────────────────────────────
export type WeaponCategory = 'pistols' | 'smgs' | 'rifles' | 'heavy' | 'knives' | 'gloves';

export interface WeaponDef {
  defindex: number;
  name: string;
  classname: string;
  category: WeaponCategory;
  team?: 'ct' | 't' | 'both';
}

export const WEAPON_CATEGORIES: { id: WeaponCategory; label: string; icon: string }[] = [
  { id: 'pistols', label: 'Pistols', icon: '🔫' },
  { id: 'smgs', label: 'SMGs', icon: '🔧' },
  { id: 'rifles', label: 'Rifles', icon: '🎯' },
  { id: 'heavy', label: 'Heavy', icon: '💣' },
  { id: 'knives', label: 'Knives', icon: '🔪' },
  { id: 'gloves', label: 'Gloves', icon: '🧤' },
];

export const WEAPONS: WeaponDef[] = [
  // Pistols
  { defindex: 4, name: 'Glock-18', classname: 'weapon_glock', category: 'pistols', team: 't' },
  { defindex: 32, name: 'P2000', classname: 'weapon_hkp2000', category: 'pistols', team: 'ct' },
  { defindex: 61, name: 'USP-S', classname: 'weapon_usp_silencer', category: 'pistols', team: 'ct' },
  { defindex: 1, name: 'Desert Eagle', classname: 'weapon_deagle', category: 'pistols', team: 'both' },
  { defindex: 2, name: 'Dual Berettas', classname: 'weapon_elite', category: 'pistols', team: 'both' },
  { defindex: 3, name: 'Five-SeveN', classname: 'weapon_fiveseven', category: 'pistols', team: 'ct' },
  { defindex: 30, name: 'Tec-9', classname: 'weapon_tec9', category: 'pistols', team: 't' },
  { defindex: 36, name: 'P250', classname: 'weapon_p250', category: 'pistols', team: 'both' },
  { defindex: 63, name: 'CZ75-Auto', classname: 'weapon_cz75a', category: 'pistols', team: 'both' },
  { defindex: 64, name: 'R8 Revolver', classname: 'weapon_revolver', category: 'pistols', team: 'both' },
  // SMGs
  { defindex: 34, name: 'MP9', classname: 'weapon_mp9', category: 'smgs', team: 'ct' },
  { defindex: 17, name: 'MAC-10', classname: 'weapon_mac10', category: 'smgs', team: 't' },
  { defindex: 24, name: 'UMP-45', classname: 'weapon_ump45', category: 'smgs', team: 'both' },
  { defindex: 19, name: 'P90', classname: 'weapon_p90', category: 'smgs', team: 'both' },
  { defindex: 26, name: 'PP-Bizon', classname: 'weapon_bizon', category: 'smgs', team: 'both' },
  { defindex: 33, name: 'MP7', classname: 'weapon_mp7', category: 'smgs', team: 'both' },
  { defindex: 23, name: 'MP5-SD', classname: 'weapon_mp5sd', category: 'smgs', team: 'both' },
  // Rifles
  { defindex: 7, name: 'AK-47', classname: 'weapon_ak47', category: 'rifles', team: 't' },
  { defindex: 16, name: 'M4A4', classname: 'weapon_m4a1', category: 'rifles', team: 'ct' },
  { defindex: 60, name: 'M4A1-S', classname: 'weapon_m4a1_silencer', category: 'rifles', team: 'ct' },
  { defindex: 10, name: 'FAMAS', classname: 'weapon_famas', category: 'rifles', team: 'ct' },
  { defindex: 13, name: 'Galil AR', classname: 'weapon_galilar', category: 'rifles', team: 't' },
  { defindex: 8, name: 'AUG', classname: 'weapon_aug', category: 'rifles', team: 'ct' },
  { defindex: 39, name: 'SG 553', classname: 'weapon_sg556', category: 'rifles', team: 't' },
  { defindex: 40, name: 'SSG 08', classname: 'weapon_ssg08', category: 'rifles', team: 'both' },
  { defindex: 9, name: 'AWP', classname: 'weapon_awp', category: 'rifles', team: 'both' },
  { defindex: 38, name: 'SCAR-20', classname: 'weapon_scar20', category: 'rifles', team: 'ct' },
  { defindex: 11, name: 'G3SG1', classname: 'weapon_g3sg1', category: 'rifles', team: 't' },
  // Heavy
  { defindex: 27, name: 'MAG-7', classname: 'weapon_mag7', category: 'heavy', team: 'ct' },
  { defindex: 35, name: 'Nova', classname: 'weapon_nova', category: 'heavy', team: 'both' },
  { defindex: 29, name: 'Sawed-Off', classname: 'weapon_sawedoff', category: 'heavy', team: 't' },
  { defindex: 25, name: 'XM1014', classname: 'weapon_xm1014', category: 'heavy', team: 'both' },
  { defindex: 14, name: 'M249', classname: 'weapon_m249', category: 'heavy', team: 'both' },
  { defindex: 28, name: 'Negev', classname: 'weapon_negev', category: 'heavy', team: 'both' },
];

// ─── Knife Catalog ──────────────────────────────────────────
export interface KnifeDef {
  id: string;
  name: string;
  defindex?: number;
}

export const KNIVES: KnifeDef[] = [
  { id: 'weapon_knife_karambit', name: 'Karambit', defindex: 507 },
  { id: 'weapon_knife_butterfly', name: 'Butterfly Knife', defindex: 515 },
  { id: 'weapon_knife_kukri', name: 'Kukri Knife', defindex: 525 },
  { id: 'weapon_knife_widowmaker', name: 'Talon Knife', defindex: 520 },
  { id: 'weapon_knife_m9_bayonet', name: 'M9 Bayonet', defindex: 508 },
  { id: 'weapon_bayonet', name: 'Bayonet', defindex: 500 },
  { id: 'weapon_knife_flip', name: 'Flip Knife', defindex: 505 },
  { id: 'weapon_knife_gut', name: 'Gut Knife', defindex: 506 },
  { id: 'weapon_knife_stiletto', name: 'Stiletto Knife', defindex: 522 },
  { id: 'weapon_knife_ursus', name: 'Ursus Knife', defindex: 519 },
  { id: 'weapon_knife_skeleton', name: 'Skeleton Knife', defindex: 525 },
  { id: 'weapon_knife_falchion', name: 'Falchion Knife', defindex: 512 },
  { id: 'weapon_knife_survival_bowie', name: 'Bowie Knife', defindex: 514 },
  { id: 'weapon_knife_push', name: 'Shadow Daggers', defindex: 516 },
  { id: 'weapon_knife_tactical', name: 'Huntsman Knife', defindex: 509 },
  { id: 'weapon_knife_css', name: 'Classic Knife', defindex: 503 },
  { id: 'weapon_knife_cord', name: 'Paracord Knife', defindex: 517 },
  { id: 'weapon_knife_outdoor', name: 'Survival Knife', defindex: 518 },
  { id: 'weapon_knife_canis', name: 'Nomad Knife', defindex: 521 },
  { id: 'weapon_knife_gypsy_jackknife', name: 'Navaja Knife', defindex: 523 },
];

// Knife finish paint IDs (shared across all knife types)
export const KNIFE_PAINTS = [
  { id: 38, name: 'Fade', rarity: 'Covert' },
  { id: 44, name: 'Case Hardened', rarity: 'Covert' },
  { id: 12, name: 'Crimson Web', rarity: 'Covert' },
  { id: 59, name: 'Slaughter', rarity: 'Covert' },
  { id: 98, name: 'Ultraviolet', rarity: 'Covert' },
  { id: 409, name: 'Tiger Tooth', rarity: 'Covert' },
  { id: 415, name: 'Doppler', rarity: 'Covert' },
  { id: 416, name: 'Gamma Doppler', rarity: 'Covert' },
  { id: 413, name: 'Marble Fade', rarity: 'Covert' },
  { id: 414, name: 'Rust Coat', rarity: 'Mil-Spec' },
  { id: 43, name: 'Damascus Steel', rarity: 'Classified' },
  { id: 410, name: 'Lore', rarity: 'Covert' },
  { id: 411, name: 'Black Laminate', rarity: 'Classified' },
  { id: 418, name: 'Bright Water', rarity: 'Mil-Spec' },
  { id: 417, name: 'Autotronic', rarity: 'Covert' },
  { id: 568, name: 'Vanilla', rarity: 'Covert' },
  { id: 5, name: 'Forest DDPAT', rarity: 'Industrial' },
  { id: 72, name: 'Safari Mesh', rarity: 'Industrial' },
  { id: 175, name: 'Scorched', rarity: 'Industrial' },
  { id: 77, name: 'Boreal Forest', rarity: 'Industrial' },
  { id: 40, name: 'Night', rarity: 'Mil-Spec' },
  { id: 42, name: 'Blue Steel', rarity: 'Mil-Spec' },
  { id: 143, name: 'Urban Masked', rarity: 'Industrial' },
  { id: 735, name: 'Lore', rarity: 'Covert' },
];

// ─── Glove Catalog ──────────────────────────────────────────
export interface GloveDef {
  defindex: number;
  name: string;
}

export const GLOVES: GloveDef[] = [
  { defindex: 5030, name: 'Leather Gloves' },
  { defindex: 5031, name: 'Sport Gloves' },
  { defindex: 5032, name: 'Driver Gloves' },
  { defindex: 5033, name: 'Hand Wraps' },
  { defindex: 5034, name: 'Moto Gloves' },
  { defindex: 5035, name: 'Specialist Gloves' },
  { defindex: 5027, name: 'Bloodhound Gloves' },
  { defindex: 5037, name: 'Hydra Gloves' },
  { defindex: 5038, name: 'Broken Fang Gloves' },
];

export const GLOVE_PAINTS: Record<number, { id: number; name: string; rarity: string }[]> = {
  5031: [ // Sport Gloves
    { id: 10006, name: 'Pandora\'s Box', rarity: 'Extraordinary' },
    { id: 10007, name: 'Hedge Maze', rarity: 'Extraordinary' },
    { id: 10008, name: 'Superconductor', rarity: 'Extraordinary' },
    { id: 10009, name: 'Arid', rarity: 'Extraordinary' },
    { id: 10036, name: 'Vice', rarity: 'Extraordinary' },
    { id: 10037, name: 'Omega', rarity: 'Extraordinary' },
    { id: 10038, name: 'Amphibious', rarity: 'Extraordinary' },
    { id: 10039, name: 'Bronze Morph', rarity: 'Extraordinary' },
    { id: 10053, name: 'Scarlet Shamagh', rarity: 'Extraordinary' },
    { id: 10054, name: 'Slingshot', rarity: 'Extraordinary' },
    { id: 10055, name: 'Nocts', rarity: 'Extraordinary' },
  ],
  5034: [ // Moto Gloves
    { id: 10024, name: 'Eclipse', rarity: 'Extraordinary' },
    { id: 10025, name: 'Spearmint', rarity: 'Extraordinary' },
    { id: 10026, name: 'Cool Mint', rarity: 'Extraordinary' },
    { id: 10027, name: 'Boom!', rarity: 'Extraordinary' },
    { id: 10044, name: 'POW!', rarity: 'Extraordinary' },
    { id: 10045, name: 'Turtle', rarity: 'Extraordinary' },
    { id: 10046, name: 'Transport', rarity: 'Extraordinary' },
    { id: 10047, name: 'Polygon', rarity: 'Extraordinary' },
  ],
  5032: [ // Driver Gloves
    { id: 10018, name: 'Lunar Weave', rarity: 'Extraordinary' },
    { id: 10019, name: 'Diamondback', rarity: 'Extraordinary' },
    { id: 10020, name: 'Crimson Weave', rarity: 'Extraordinary' },
    { id: 10021, name: 'Imperial Plaid', rarity: 'Extraordinary' },
    { id: 10040, name: 'King Snake', rarity: 'Extraordinary' },
    { id: 10041, name: 'Racing Green', rarity: 'Extraordinary' },
    { id: 10042, name: 'Overtake', rarity: 'Extraordinary' },
    { id: 10043, name: 'Queen Jaguar', rarity: 'Extraordinary' },
  ],
  5033: [ // Hand Wraps
    { id: 10010, name: 'Leather', rarity: 'Extraordinary' },
    { id: 10011, name: 'Spruce DDPAT', rarity: 'Extraordinary' },
    { id: 10012, name: 'Badlands', rarity: 'Extraordinary' },
    { id: 10013, name: 'Slaughter', rarity: 'Extraordinary' },
    { id: 10048, name: 'Overprint', rarity: 'Extraordinary' },
    { id: 10049, name: 'Duct Tape', rarity: 'Extraordinary' },
    { id: 10050, name: 'Arboreal', rarity: 'Extraordinary' },
    { id: 10051, name: 'Cobalt Skulls', rarity: 'Extraordinary' },
    { id: 10052, name: 'CAUTION!', rarity: 'Extraordinary' },
  ],
  5035: [ // Specialist Gloves
    { id: 10030, name: 'Crimson Kimono', rarity: 'Extraordinary' },
    { id: 10031, name: 'Emerald Web', rarity: 'Extraordinary' },
    { id: 10032, name: 'Foundation', rarity: 'Extraordinary' },
    { id: 10033, name: 'Mogul', rarity: 'Extraordinary' },
    { id: 10056, name: 'Fade', rarity: 'Extraordinary' },
    { id: 10057, name: 'Buckshot', rarity: 'Extraordinary' },
    { id: 10058, name: 'Field Agent', rarity: 'Extraordinary' },
    { id: 10059, name: 'Marble Fade', rarity: 'Extraordinary' },
    { id: 10060, name: 'Tiger Strike', rarity: 'Extraordinary' },
  ],
  5030: [ // Leather Gloves
    { id: 10014, name: 'Wrap (Leather)', rarity: 'Extraordinary' },
    { id: 10015, name: 'Mangrove', rarity: 'Extraordinary' },
  ],
  5027: [ // Bloodhound Gloves
    { id: 10000, name: 'Charred', rarity: 'Extraordinary' },
    { id: 10001, name: 'Snakebite', rarity: 'Extraordinary' },
    { id: 10002, name: 'Bronzed', rarity: 'Extraordinary' },
    { id: 10003, name: 'Guerrilla', rarity: 'Extraordinary' },
  ],
  5037: [ // Hydra Gloves
    { id: 10034, name: 'Case Hardened', rarity: 'Extraordinary' },
    { id: 10035, name: 'Emerald', rarity: 'Extraordinary' },
    { id: 10028, name: 'Rattler', rarity: 'Extraordinary' },
    { id: 10029, name: 'Mangrove', rarity: 'Extraordinary' },
  ],
  5038: [ // Broken Fang Gloves
    { id: 10061, name: 'Jade', rarity: 'Extraordinary' },
    { id: 10062, name: 'Yellow-banded', rarity: 'Extraordinary' },
    { id: 10063, name: 'Unhinged', rarity: 'Extraordinary' },
    { id: 10064, name: 'Needle Point', rarity: 'Extraordinary' },
  ],
};

// ─── Agent Catalog ──────────────────────────────────────────
export interface AgentDef {
  id: string;
  name: string;
  team: 'ct' | 't';
  image?: string;
}

export const AGENTS: AgentDef[] = [
  // CT Agents
  { id: 'special_agent_ava', name: 'Special Agent Ava', team: 'ct' },
  { id: 'operator_agent_ctm', name: 'Operator', team: 'ct' },
  { id: 'cmdr_mae_dead_cold', name: 'Cmdr. Mae (Dead Cold)', team: 'ct' },
  { id: 'swat_female', name: 'SWAT Female', team: 'ct' },
  { id: 'seal_frogman', name: 'SEAL Frogman', team: 'ct' },
  { id: 'ctm_gendarmerie_variantc', name: 'Chem-Haz Capitaine', team: 'ct' },
  { id: 'ctm_st6_variante', name: 'Lt. Commander Ricksaw', team: 'ct' },
  { id: 'ctm_fbi_variantf', name: 'FBI HRT', team: 'ct' },
  { id: 'ctm_sas_variantf', name: 'SAS (Bravo)', team: 'ct' },
  // T Agents
  { id: 'sir_bloody_silent_darryl', name: 'Sir Bloody Silent Darryl', team: 't' },
  { id: 'sir_bloody_miami_darryl', name: 'Sir Bloody Miami Darryl', team: 't' },
  { id: 'vypa_sista_of_the_revolution', name: 'Vypa (Revolution)', team: 't' },
  { id: 'ground_rebel_elite_crew', name: 'Ground Rebel (Elite Crew)', team: 't' },
  { id: 'doctor_romanov', name: 'Doctor Romanov', team: 't' },
  { id: 'tm_leet_variantg', name: 'The Elite Mr. Muhlik', team: 't' },
  { id: 'tm_professional_varf', name: 'Getaway Sally', team: 't' },
  { id: 'tm_phoenix_varianti', name: 'Street Soldier', team: 't' },
];

// ─── Music Kit Catalog ──────────────────────────────────────
export interface MusicKitDef {
  id: number;
  name: string;
  artist: string;
}

export const MUSIC_KITS: MusicKitDef[] = [
  { id: 1, name: 'Default', artist: 'Valve' },
  { id: 3, name: 'Desert Fire', artist: 'Feed Me' },
  { id: 4, name: 'Crimson Assault', artist: 'Dren' },
  { id: 5, name: 'Total Domination', artist: 'Beartooth' },
  { id: 6, name: 'Metal', artist: 'Daniel Sadowski' },
  { id: 7, name: "I'm Coming For You", artist: 'Scarlxrd' },
  { id: 8, name: 'Kill Kit', artist: 'Austin Wintory' },
  { id: 9, name: 'Seeing Voices', artist: 'Austin Wintory' },
  { id: 10, name: 'Midnight Riders', artist: 'Midnight Riders' },
  { id: 11, name: 'SKOG | II-Headshot', artist: 'SKOG' },
  { id: 12, name: 'SKOG | III-Arena', artist: 'SKOG' },
  { id: 13, name: 'Hotline Miami', artist: 'Various Artists' },
  { id: 14, name: 'Insurgency', artist: 'Matt Martians' },
  { id: 15, name: 'Tacticians', artist: 'Tree Adams' },
];

// ─── Coins/Pins Catalog ────────────────────────────────────
export interface CoinDef {
  id: number;
  name: string;
  type: 'service_medal' | 'operation_coin' | 'pin';
}

export const COINS: CoinDef[] = [
  { id: 874, name: '2020 Service Medal', type: 'service_medal' },
  { id: 875, name: '2021 Service Medal', type: 'service_medal' },
  { id: 876, name: '2022 Service Medal', type: 'service_medal' },
  { id: 1331, name: 'Operation Riptide Coin', type: 'operation_coin' },
  { id: 1332, name: 'Operation Broken Fang Coin', type: 'operation_coin' },
  { id: 1349, name: 'Loyalty Badge', type: 'pin' },
  { id: 1350, name: 'Global Offensive Badge', type: 'pin' },
  { id: 1351, name: 'Arms Deal Coin', type: 'pin' },
  { id: 1352, name: 'Tactics Pin', type: 'pin' },
  { id: 1353, name: 'Guardian Elite Pin', type: 'pin' },
  { id: 1354, name: 'Mirage Pin', type: 'pin' },
  { id: 1355, name: 'Inferno Pin', type: 'pin' },
  { id: 1356, name: 'Nuke Pin', type: 'pin' },
];

// ─── Image helpers ──────────────────────────────────────────
export function getWeaponImage(_classname: string): string {
  return IMG_BASE;
}

export function getSkinImage(classname: string, _paintId: number): string {
  return getWeaponImage(classname);
}

export function getKnifeImageUrl(_knifeId: string): string {
  return IMG_BASE;
}

export function getKnifeSkinImage(knifeId: string, _paintId: number): string {
  return getKnifeImageUrl(knifeId);
}

// Rarity color mapping
export function getRarityColor(rarity: string): string {
  switch (rarity) {
    case 'Covert': return 'text-red-400 border-red-500/30 bg-red-500/5';
    case 'Classified': return 'text-pink-400 border-pink-500/30 bg-pink-500/5';
    case 'Restricted': return 'text-purple-400 border-purple-500/30 bg-purple-500/5';
    case 'Mil-Spec': return 'text-blue-400 border-blue-500/30 bg-blue-500/5';
    case 'Industrial': return 'text-cyan-400 border-cyan-500/30 bg-cyan-500/5';
    case 'Extraordinary': return 'text-yellow-400 border-yellow-500/30 bg-yellow-500/5';
    default: return 'text-muted-foreground border-border/30 bg-muted/10';
  }
}

export function getRarityBorderColor(rarity: string): string {
  switch (rarity) {
    case 'Covert': return 'border-red-500/40';
    case 'Classified': return 'border-pink-500/40';
    case 'Restricted': return 'border-purple-500/40';
    case 'Mil-Spec': return 'border-blue-500/40';
    case 'Industrial': return 'border-cyan-500/40';
    case 'Extraordinary': return 'border-yellow-500/40';
    default: return 'border-border/30';
  }
}
