// Steam CDN skin image URL helpers
// Uses community/steamstatic CDN for weapon paint images

/**
 * Get weapon skin image URL from Steam CDN
 * Format: https://raw.githubusercontent.com/nicekill/csgo-skin-images/... or steamcdn
 * Most reliable: SteamCDN weapon_paint images
 */

// Weapon classname mapping from defindex
const WEAPON_CLASSNAMES: Record<number, string> = {
  1: 'weapon_deagle',
  2: 'weapon_elite',
  3: 'weapon_fiveseven',
  4: 'weapon_glock',
  7: 'weapon_ak47',
  8: 'weapon_aug',
  9: 'weapon_awp',
  10: 'weapon_famas',
  11: 'weapon_g3sg1',
  13: 'weapon_galilar',
  14: 'weapon_m249',
  16: 'weapon_m4a1',
  17: 'weapon_mac10',
  19: 'weapon_p90',
  23: 'weapon_mp5sd',
  24: 'weapon_ump45',
  25: 'weapon_xm1014',
  26: 'weapon_bizon',
  27: 'weapon_mag7',
  28: 'weapon_negev',
  29: 'weapon_sawedoff',
  30: 'weapon_tec9',
  32: 'weapon_hkp2000',
  33: 'weapon_mp7',
  34: 'weapon_mp9',
  35: 'weapon_nova',
  36: 'weapon_p250',
  38: 'weapon_scar20',
  39: 'weapon_sg556',
  40: 'weapon_ssg08',
  60: 'weapon_m4a1_silencer',
  61: 'weapon_usp_silencer',
  63: 'weapon_cz75a',
  64: 'weapon_revolver',
};

/**
 * Get a weapon skin image from Steam CDN
 * Uses the format: https://raw.githubusercontent.com/ByMykel/counter-strike-image-tracker/main/static/panorama/images/econ/default_generated/{weapon}_light_{paintid}_light_large.png
 */
export function getWeaponSkinImage(defindex: number, paintId: number): string {
  const classname = WEAPON_CLASSNAMES[defindex];
  if (!classname || !paintId) {
    // Return a default weapon icon
    return getDefaultWeaponImage(defindex);
  }
  return `https://raw.githubusercontent.com/ByMykel/counter-strike-image-tracker/main/static/panorama/images/econ/default_generated/${classname}_light_${paintId}_light_large.png`;
}

/**
 * Get default weapon image (no skin)
 */
export function getDefaultWeaponImage(defindex: number): string {
  const classname = WEAPON_CLASSNAMES[defindex];
  if (!classname) return '';
  return `https://raw.githubusercontent.com/ByMykel/counter-strike-image-tracker/main/static/panorama/images/econ/weapons/base_weapons/${classname}.png`;
}

/**
 * Knife image URLs
 */
const KNIFE_BASE = 'https://raw.githubusercontent.com/ByMykel/counter-strike-image-tracker/main/static/panorama/images/econ/weapons/base_weapons';

const KNIFE_IMAGES: Record<string, string> = {
  weapon_knife_karambit: `${KNIFE_BASE}/weapon_knife_karambit.png`,
  weapon_knife_butterfly: `${KNIFE_BASE}/weapon_knife_butterfly.png`,
  weapon_knife_kukri: `${KNIFE_BASE}/weapon_knife_kukri.png`,
  weapon_knife_widowmaker: `${KNIFE_BASE}/weapon_knife_widowmaker.png`,
  weapon_knife_cord: `${KNIFE_BASE}/weapon_knife_cord.png`,
  weapon_knife_outdoor: `${KNIFE_BASE}/weapon_knife_outdoor.png`,
  weapon_knife_m9_bayonet: `${KNIFE_BASE}/weapon_knife_m9_bayonet.png`,
  weapon_knife_flip: `${KNIFE_BASE}/weapon_knife_flip.png`,
  weapon_knife_gut: `${KNIFE_BASE}/weapon_knife_gut.png`,
  weapon_knife_stiletto: `${KNIFE_BASE}/weapon_knife_stiletto.png`,
  weapon_knife_ursus: `${KNIFE_BASE}/weapon_knife_ursus.png`,
  weapon_knife_skeleton: `${KNIFE_BASE}/weapon_knife_skeleton.png`,
  weapon_knife_falchion: `${KNIFE_BASE}/weapon_knife_falchion.png`,
  weapon_knife_survival_bowie: `${KNIFE_BASE}/weapon_knife_survival_bowie.png`,
  weapon_knife_push: `${KNIFE_BASE}/weapon_knife_push.png`,
  weapon_knife_tactical: `${KNIFE_BASE}/weapon_knife_tactical.png`,
  weapon_knife_css: `${KNIFE_BASE}/weapon_knife_css.png`,
  weapon_bayonet: `${KNIFE_BASE}/weapon_bayonet.png`,
  weapon_knife_canis: `${KNIFE_BASE}/weapon_knife_canis.png`,
  weapon_knife_gypsy_jackknife: `${KNIFE_BASE}/weapon_knife_gypsy_jackknife.png`,
};

export function getKnifeImage(knifeId: string): string {
  return KNIFE_IMAGES[knifeId] || '';
}

/**
 * Get paint name from defindex + paintId
 */
/**
 * Resolve an image URL candidate – returns the URL if it loads, null otherwise.
 */
export async function resolveImageCandidate(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(url);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export function getPaintName(defindex: number, paintId: number, popularPaints: Record<number, { id: number; name: string }[]>): string {
  const paints = popularPaints[defindex];
  if (paints) {
    const found = paints.find(p => p.id === paintId);
    if (found) return found.name;
  }
  return `Paint #${paintId}`;
}
