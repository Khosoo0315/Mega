const API_BASE = "https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en";
const TTL_MS = 1000 * 60 * 60 * 12;

type CachePayload<T> = {
  savedAt: number;
  data: T;
};

export interface RemoteCatalogSkin {
  id: string;
  name: string;
  image?: string;
  description?: string;
  paint_index: string | null;
  min_float?: number;
  max_float?: number;
  weapon: {
    id: string;
    weapon_id: number;
    name: string;
  };
  pattern?: {
    id?: string;
    name?: string;
  } | null;
  rarity?: {
    id?: string;
    name?: string;
    color?: string;
  } | null;
  wears?: Array<{
    id: string;
    name: string;
  }>;
  team?: {
    id?: string;
    name?: string;
  } | null;
}

export interface RemoteCatalogAgent {
  id: string;
  name: string;
  image?: string;
  team?: {
    id?: string;
    name?: string;
  } | null;
  rarity?: {
    id?: string;
    name?: string;
    color?: string;
  } | null;
  def_index?: string;
  model_player?: string;
  original?: {
    name?: string;
    image_inventory?: string;
  } | null;
}

export interface RemoteBaseWeapon {
  id: string;
  name: string;
  def_index: number;
  image?: string;
  category?: {
    id?: string;
    name?: string;
  } | null;
}

const readCache = <T,>(key: string): T | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachePayload<T>;
    if (!parsed?.savedAt || Date.now() - parsed.savedAt > TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
};

const writeCache = <T,>(key: string, data: T) => {
  if (typeof window === 'undefined') return;
  try {
    const payload: CachePayload<T> = { savedAt: Date.now(), data };
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // ignore cache failures
  }
};

async function fetchJson<T>(path: string, cacheKey: string): Promise<T> {
  const cached = readCache<T>(cacheKey);
  if (cached) return cached;

  const response = await fetch(`${API_BASE}/${path}`);
  if (!response.ok) {
    throw new Error(`CS2 catalog fetch failed: ${response.status}`);
  }

  const data = (await response.json()) as T;
  writeCache(cacheKey, data);
  return data;
}

export const cs2CatalogApi = {
  getSkins: () => fetchJson<RemoteCatalogSkin[]>('skins.json', 'mga:cs2:skins:v3'),
  getAgents: () => fetchJson<RemoteCatalogAgent[]>('agents.json', 'mga:cs2:agents:v3'),
  getBaseWeapons: () => fetchJson<RemoteBaseWeapon[]>('base_weapons.json', 'mga:cs2:base-weapons:v3'),
};

export interface CatalogPaintOption {
  id: number;
  name: string;
  image?: string;
  rarity?: string;
  minFloat?: number;
  maxFloat?: number;
}

export const normalizeCatalogPaintOptions = (
  skins: RemoteCatalogSkin[],
  predicate: (item: RemoteCatalogSkin) => boolean,
): CatalogPaintOption[] => {
  const byPaint = new Map<number, CatalogPaintOption>();

  skins.forEach((item) => {
    if (!predicate(item)) return;
    const paintId = Number(item.paint_index);
    if (!Number.isFinite(paintId) || paintId <= 0) return;

    if (!byPaint.has(paintId)) {
      byPaint.set(paintId, {
        id: paintId,
        name: item.pattern?.name || item.name,
        image: item.image,
        rarity: item.rarity?.name,
        minFloat: item.min_float,
        maxFloat: item.max_float,
      });
    }
  });

  return Array.from(byPaint.values()).sort((a, b) => a.name.localeCompare(b.name));
};

export const findCatalogSkinImage = (
  skins: RemoteCatalogSkin[],
  weaponDefindex: number,
  paintId: number,
): string | undefined => {
  const direct = skins.find((item) => item.weapon?.weapon_id === weaponDefindex && Number(item.paint_index) === paintId && item.image);
  return direct?.image;
};

export const findBaseWeaponImage = (
  baseWeapons: RemoteBaseWeapon[],
  weaponDefindex: number,
): string | undefined => {
  return baseWeapons.find((item) => item.def_index === weaponDefindex)?.image;
};
