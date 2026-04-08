// WeaponPaints Backend API Service
// All requests go through configurable base URL with API key auth

// Route through edge function proxy to avoid CORS and keep API key server-side
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const PROXY_BASE = `${SUPABASE_URL}/functions/v1/skins-proxy`;

// ─── Types ───────────────────────────────────────────────────

export interface KnifeEntry {
  steamid: string;
  weapon_team: number;
  knife: string;
}

export interface GloveEntry {
  steamid: string;
  weapon_team: number;
  weapon_defindex: number;
}

export interface AgentEntry {
  steamid: string;
  agent_ct: string;
  agent_t: string;
}

export interface SkinEntry {
  steamid: string;
  weapon_team: number;
  weapon_defindex: number;
  weapon_paint_id: number;
  weapon_wear: number;
  weapon_seed?: number;
  weapon_nametag?: string | null;
  weapon_stattrak?: number;
  weapon_stattrak_count?: number;
  weapon_sticker_0?: string;
  weapon_sticker_1?: string;
  weapon_sticker_2?: string;
  weapon_sticker_3?: string;
  weapon_sticker_4?: string;
  weapon_keychain?: string;
}

export interface PlayerResponse {
  ok: boolean;
  steamid: string;
  knife: KnifeEntry[];
  gloves: GloveEntry[];
  agents: AgentEntry | null;
  skins: SkinEntry[];
}

// ─── Helpers ─────────────────────────────────────────────────

const headers = (): HeadersInit => {
  const h: Record<string, string> = {
    'Content-Type': 'application/json',
    'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '',
  };
  return h;
};

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  if (!SUPABASE_URL) throw new Error('Supabase URL тохируулаагүй байна');
  const res = await fetch(`${PROXY_BASE}${path}`, { ...options, headers: headers() });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(body || `API Error: ${res.status}`);
  }
  return res.json();
}

// ─── API Methods ─────────────────────────────────────────────

export const skinsApi = {
  /** Fetch all player data (knife, gloves, agents, skins) */
  getPlayer: (steamid: string) =>
    apiFetch<PlayerResponse>(`/api/player/${steamid}`),

  /** Set knife for a team (2=T, 3=CT) */
  setKnife: (steamid: string, knife: string, weapon_team?: number) =>
    apiFetch<{ ok: boolean }>('/api/knife', {
      method: 'PUT',
      body: JSON.stringify({ steamid, knife, weapon_team }),
    }),

  /** Set gloves for a team */
  setGloves: (steamid: string, weapon_defindex: number, weapon_team?: number) =>
    apiFetch<{ ok: boolean }>('/api/gloves', {
      method: 'PUT',
      body: JSON.stringify({ steamid, weapon_defindex, weapon_team }),
    }),

  /** Set agents (CT + T) */
  setAgents: (steamid: string, agent_ct: string, agent_t: string) =>
    apiFetch<{ ok: boolean }>('/api/agents', {
      method: 'PUT',
      body: JSON.stringify({ steamid, agent_ct, agent_t }),
    }),

  /** Add or update a weapon skin */
  setSkin: (data: {
    steamid: string;
    weapon_team: number;
    weapon_defindex: number;
    weapon_paint_id: number;
    weapon_wear: number;
  }) =>
    apiFetch<{ ok: boolean }>('/api/skin', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  /** Delete a weapon skin */
  deleteSkin: (data: {
    steamid: string;
    weapon_team: number;
    weapon_defindex: number;
  }) =>
    apiFetch<{ ok: boolean }>('/api/skin', {
      method: 'DELETE',
      body: JSON.stringify(data),
    }),
};

// ─── Static Catalogs ─────────────────────────────────────────

export const KNIFE_OPTIONS = [
  { id: 'weapon_knife_karambit', name: 'Karambit' },
  { id: 'weapon_knife_butterfly', name: 'Butterfly Knife' },
  { id: 'weapon_knife_kukri', name: 'Kukri Knife' },
  { id: 'weapon_knife_widowmaker', name: 'Talon Knife' },
  { id: 'weapon_knife_cord', name: 'Paracord Knife' },
  { id: 'weapon_knife_outdoor', name: 'Survival Knife' },
  { id: 'weapon_knife_m9_bayonet', name: 'M9 Bayonet' },
  { id: 'weapon_knife_flip', name: 'Flip Knife' },
  { id: 'weapon_knife_gut', name: 'Gut Knife' },
  { id: 'weapon_knife_stiletto', name: 'Stiletto Knife' },
  { id: 'weapon_knife_ursus', name: 'Ursus Knife' },
  { id: 'weapon_knife_skeleton', name: 'Skeleton Knife' },
  { id: 'weapon_knife_falchion', name: 'Falchion Knife' },
  { id: 'weapon_knife_survival_bowie', name: 'Bowie Knife' },
  { id: 'weapon_knife_push', name: 'Shadow Daggers' },
  { id: 'weapon_knife_tactical', name: 'Huntsman Knife' },
  { id: 'weapon_knife_css', name: 'Classic Knife' },
  { id: 'weapon_bayonet', name: 'Bayonet' },
  { id: 'weapon_knife_canis', name: 'Nomad Knife' },
  { id: 'weapon_knife_gypsy_jackknife', name: 'Navaja Knife' },
];

export const GLOVE_OPTIONS = [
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

export const CT_AGENT_OPTIONS = [
  { id: 'special_agent_ava', name: 'Special Agent Ava' },
  { id: 'operator_agent_ctm', name: 'Operator (CT)' },
  { id: 'cmdr_mae_dead_cold', name: 'Cmdr. Mae (Dead Cold)' },
  { id: 'swat_female', name: 'SWAT Female' },
  { id: 'seal_frogman', name: 'SEAL Frogman' },
];

export const T_AGENT_OPTIONS = [
  { id: 'sir_bloody_silent_darryl', name: 'Sir Bloody Silent Darryl' },
  { id: 'sir_bloody_miami_darryl', name: 'Sir Bloody Miami Darryl' },
  { id: 'vypa_sista_of_the_revolution', name: 'Vypa (Revolution)' },
  { id: 'ground_rebel_elite_crew', name: 'Ground Rebel (Elite Crew)' },
  { id: 'doctor_romanov', name: 'Doctor Romanov' },
];

export const WEAPON_OPTIONS = [
  { defindex: 7, name: 'AK-47' },
  { defindex: 16, name: 'M4A4' },
  { defindex: 60, name: 'M4A1-S' },
  { defindex: 9, name: 'AWP' },
  { defindex: 61, name: 'USP-S' },
  { defindex: 4, name: 'Glock-18' },
  { defindex: 1, name: 'Desert Eagle' },
  { defindex: 2, name: 'Dual Berettas' },
  { defindex: 3, name: 'Five-SeveN' },
  { defindex: 36, name: 'P250' },
  { defindex: 30, name: 'Tec-9' },
  { defindex: 63, name: 'CZ75-Auto' },
  { defindex: 64, name: 'R8 Revolver' },
  { defindex: 32, name: 'P2000' },
  { defindex: 34, name: 'MP9' },
  { defindex: 17, name: 'MAC-10' },
  { defindex: 24, name: 'UMP-45' },
  { defindex: 19, name: 'P90' },
  { defindex: 26, name: 'PP-Bizon' },
  { defindex: 33, name: 'MP7' },
  { defindex: 23, name: 'MP5-SD' },
  { defindex: 10, name: 'FAMAS' },
  { defindex: 13, name: 'Galil AR' },
  { defindex: 8, name: 'AUG' },
  { defindex: 40, name: 'SSG 08' },
  { defindex: 38, name: 'SCAR-20' },
  { defindex: 11, name: 'G3SG1' },
  { defindex: 39, name: 'SG 553' },
  { defindex: 27, name: 'MAG-7' },
  { defindex: 35, name: 'Nova' },
  { defindex: 29, name: 'Sawed-Off' },
  { defindex: 25, name: 'XM1014' },
  { defindex: 14, name: 'M249' },
  { defindex: 28, name: 'Negev' },
];

export const TEAM_OPTIONS = [
  { value: 2, label: 'T (Terrorist)' },
  { value: 3, label: 'CT (Counter-Terrorist)' },
];

export const POPULAR_PAINT_IDS: Record<number, { id: number; name: string }[]> = {
  7: [ // AK-47
    { id: 801, name: 'Asiimov' }, { id: 282, name: 'Redline' }, { id: 474, name: 'Vulcan' },
    { id: 180, name: 'Fire Serpent' }, { id: 735, name: 'Neon Rider' }, { id: 675, name: 'The Empress' },
    { id: 1283, name: 'Ice Coaled' }, { id: 524, name: 'Fuel Injector' }, { id: 44, name: 'Case Hardened' },
    { id: 600, name: 'Bloodsport' }, { id: 302, name: 'Wasteland Rebel' }, { id: 226, name: 'Jaguar' },
    { id: 490, name: 'Aquamarine Revenge' }, { id: 380, name: 'Frontside Misty' }, { id: 456, name: 'Hydroponic' },
    { id: 1018, name: 'Slate' }, { id: 926, name: 'Wild Lotus' }, { id: 792, name: 'Phantom Disruptor' },
    { id: 1124, name: 'Leet Museo' }, { id: 867, name: 'Nightwish' },
  ],
  16: [ // M4A4
    { id: 309, name: 'Howl' }, { id: 801, name: 'Asiimov' }, { id: 653, name: 'Neo-Noir' },
    { id: 512, name: 'Desolate Space' }, { id: 1046, name: 'Spider Lily' }, { id: 632, name: 'Buzz Kill' },
    { id: 336, name: 'Dragon King' }, { id: 400, name: 'Royal Paladin' }, { id: 480, name: 'Evil Daimyo' },
    { id: 588, name: 'Hellfire' }, { id: 844, name: 'In Living Color' }, { id: 1020, name: 'Tooth Fairy' },
    { id: 155, name: 'Radiation Hazard' }, { id: 380, name: 'The Battlestar' },
  ],
  60: [ // M4A1-S
    { id: 430, name: 'Hyper Beast' }, { id: 979, name: 'Printstream' }, { id: 497, name: 'Golden Coil' },
    { id: 548, name: "Chantico's Fire" }, { id: 587, name: 'Mecha Industries' }, { id: 644, name: 'Player Two' },
    { id: 326, name: 'Cyrex' }, { id: 360, name: 'Atomic Alloy' }, { id: 48, name: 'Hot Rod' },
    { id: 440, name: 'Icarus Fell' }, { id: 681, name: 'Nightmare' }, { id: 321, name: 'Nitro' },
    { id: 1014, name: 'Emphorosaur-S' }, { id: 1071, name: 'Blue Phosphor' },
  ],
  9: [ // AWP
    { id: 344, name: 'Dragon Lore' }, { id: 279, name: 'Asiimov' }, { id: 475, name: 'Hyper Beast' },
    { id: 51, name: 'Lightning Strike' }, { id: 484, name: 'Medusa' }, { id: 756, name: 'Gungnir' },
    { id: 38, name: 'Fade' }, { id: 979, name: 'Printstream' }, { id: 662, name: 'Neo-Noir' },
    { id: 803, name: 'Wildfire' }, { id: 1061, name: 'Chromatic Aberration' }, { id: 1128, name: 'Doodle Lore' },
    { id: 227, name: 'Electric Hive' }, { id: 174, name: 'Boom' }, { id: 446, name: 'Man-o-war' },
    { id: 640, name: 'Fever Dream' }, { id: 1012, name: 'Containment Breach' },
  ],
  61: [ // USP-S
    { id: 504, name: 'Kill Confirmed' }, { id: 653, name: 'Neo-Noir' }, { id: 360, name: 'Orion' },
    { id: 979, name: 'Printstream' }, { id: 521, name: 'Cortex' }, { id: 60, name: 'Stainless' },
    { id: 313, name: 'Caiman' }, { id: 183, name: 'Serum' }, { id: 710, name: 'Blueprint' },
    { id: 318, name: 'Guardian' }, { id: 637, name: 'Flashback' }, { id: 1090, name: 'Ticket to Hell' },
  ],
  4: [ // Glock-18
    { id: 38, name: 'Fade' }, { id: 353, name: 'Water Elemental' }, { id: 586, name: 'Bullet Queen' },
    { id: 653, name: 'Neo-Noir' }, { id: 48, name: 'Reactor' }, { id: 367, name: 'Twilight Galaxy' },
    { id: 437, name: 'Wasteland Rebel' }, { id: 680, name: 'Vogue' }, { id: 1023, name: 'Winterized' },
    { id: 363, name: 'Grinder' }, { id: 278, name: 'Dragon Tattoo' },
  ],
  1: [ // Desert Eagle
    { id: 37, name: 'Blaze' }, { id: 527, name: 'Kumicho Dragon' }, { id: 711, name: 'Code Red' },
    { id: 979, name: 'Printstream' }, { id: 185, name: 'Golden Koi' }, { id: 351, name: 'Conspiracy' },
    { id: 231, name: 'Crimson Web' }, { id: 328, name: 'Cobalt Disruption' }, { id: 469, name: 'Midnight Storm' },
    { id: 622, name: 'Mecha Industries' }, { id: 803, name: 'Fennec Fox' },
  ],
  2: [ // Dual Berettas
    { id: 532, name: 'Twin Turbo' }, { id: 503, name: 'Cobalt Quartz' }, { id: 660, name: 'Melondrama' },
    { id: 386, name: 'Royal Consorts' }, { id: 544, name: 'Urban Shock' }, { id: 261, name: 'Marina' },
  ],
  3: [ // Five-SeveN
    { id: 352, name: 'Monkey Business' }, { id: 660, name: 'Angry Mob' }, { id: 427, name: 'Retrobution' },
    { id: 44, name: 'Case Hardened' }, { id: 704, name: 'Fairy Tale' }, { id: 537, name: 'Neon Kimono' },
  ],
  36: [ // P250
    { id: 801, name: 'Asiimov' }, { id: 388, name: 'Muertos' }, { id: 271, name: 'Mehndi' },
    { id: 507, name: 'Wingshot' }, { id: 617, name: 'See Ya Later' }, { id: 665, name: 'Nevermore' },
  ],
  30: [ // Tec-9
    { id: 38, name: 'Fade' }, { id: 594, name: 'Fuel Injector' }, { id: 616, name: 'Decimator' },
    { id: 350, name: 'Toxic' }, { id: 806, name: 'Brother' }, { id: 453, name: 'Avalanche' },
  ],
  63: [ // CZ75-Auto
    { id: 270, name: 'Victoria' }, { id: 460, name: 'Xiangliu' }, { id: 579, name: 'Eco' },
    { id: 543, name: 'Polymer' }, { id: 326, name: 'Crimson Web' },
  ],
  64: [ // R8 Revolver
    { id: 38, name: 'Fade' }, { id: 706, name: 'Banana Cannon' }, { id: 595, name: 'Llama Cannon' },
    { id: 543, name: 'Amber Fade' }, { id: 523, name: 'Crimson Web' },
  ],
  32: [ // P2000
    { id: 803, name: 'Fire Elemental' }, { id: 389, name: 'Handgun' }, { id: 274, name: 'Ocean Foam' },
    { id: 544, name: 'Imperial Dragon' }, { id: 37, name: 'Amber Fade' },
  ],
  34: [ // MP9
    { id: 487, name: 'Hydra' }, { id: 586, name: 'Airlock' }, { id: 679, name: 'Food Chain' },
    { id: 480, name: 'Ruby Poison Dart' }, { id: 559, name: 'Wild Lily' },
  ],
  17: [ // MAC-10
    { id: 38, name: 'Fade' }, { id: 433, name: 'Neon Rider' }, { id: 580, name: 'Stalker' },
    { id: 651, name: 'Disco Tech' }, { id: 473, name: 'Nuclear Garden' },
  ],
  24: [ // UMP-45
    { id: 488, name: 'Primal Saber' }, { id: 705, name: 'Momentum' }, { id: 556, name: 'Arctic Wolf' },
    { id: 624, name: 'Moonrise' }, { id: 527, name: 'Metal Flowers' },
  ],
  19: [ // P90
    { id: 801, name: 'Asiimov' }, { id: 360, name: 'Death by Kitty' }, { id: 520, name: 'Shapewood' },
    { id: 596, name: 'Shallow Grave' }, { id: 689, name: 'Cocoa Rampage' },
  ],
  26: [ // PP-Bizon
    { id: 493, name: 'Judgement of Anubis' }, { id: 362, name: 'Antique' }, { id: 570, name: 'High Roller' },
  ],
  33: [ // MP7
    { id: 510, name: 'Nemesis' }, { id: 365, name: 'Skulls' }, { id: 586, name: 'Bloodsport' },
    { id: 694, name: 'Neon Ply' },
  ],
  23: [ // MP5-SD
    { id: 720, name: 'Phosphor' }, { id: 679, name: 'Agent' }, { id: 690, name: 'Desert Strike' },
  ],
  10: [ // FAMAS
    { id: 480, name: 'Roll Cage' }, { id: 534, name: 'Mecha Industries' }, { id: 376, name: 'Djinn' },
    { id: 697, name: 'Eye of Athena' }, { id: 571, name: 'Commemoration' },
  ],
  13: [ // Galil AR
    { id: 578, name: 'Chatterbox' }, { id: 379, name: 'Eco' }, { id: 494, name: 'Sugar Rush' },
    { id: 679, name: 'Phoenix Blacklight' },
  ],
  8: [ // AUG
    { id: 455, name: 'Chameleon' }, { id: 689, name: 'Momentum' }, { id: 545, name: 'Fleet Flock' },
    { id: 47, name: 'Hot Rod' }, { id: 691, name: 'Flame Jinn' },
  ],
  40: [ // SSG 08
    { id: 487, name: 'Dragonfire' }, { id: 364, name: 'Blood in the Water' }, { id: 504, name: 'Fever Dream' },
    { id: 644, name: 'Death Strike' }, { id: 222, name: 'Acid Fade' },
  ],
  38: [ // SCAR-20
    { id: 312, name: 'Cyrex' }, { id: 597, name: 'Bloodsport' }, { id: 231, name: 'Crimson Web' },
    { id: 668, name: 'Enforcer' },
  ],
  11: [ // G3SG1
    { id: 511, name: 'The Executioner' }, { id: 631, name: 'High Seas' }, { id: 438, name: 'Stinger' },
  ],
  39: [ // SG 553
    { id: 487, name: 'Cyrex' }, { id: 604, name: 'Integrale' }, { id: 383, name: 'Tiger Moth' },
    { id: 680, name: 'Darkwing' },
  ],
  27: [ // MAG-7
    { id: 318, name: 'Bulldozer' }, { id: 603, name: 'SWAG-7' }, { id: 679, name: 'Justice' },
  ],
  35: [ // Nova
    { id: 430, name: 'Hyper Beast' }, { id: 517, name: 'Toy Soldier' }, { id: 326, name: 'Antique' },
  ],
  29: [ // Sawed-Off
    { id: 586, name: 'The Kraken' }, { id: 493, name: 'Limelight' }, { id: 526, name: 'Wasteland Princess' },
  ],
  25: [ // XM1014
    { id: 591, name: 'Incinegator' }, { id: 486, name: 'Tranquility' }, { id: 512, name: 'Ziggy' },
  ],
  14: [ // M249
    { id: 512, name: 'Emerald Poison Dart' }, { id: 524, name: 'Nebula Crusader' },
  ],
  28: [ // Negev
    { id: 539, name: 'Power Loader' }, { id: 523, name: 'Lionfish' }, { id: 441, name: 'Loudmouth' },
  ],
};
