import { useState, useMemo, useCallback, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Layout from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import {
  Loader2, LogIn, RefreshCw, AlertTriangle, Info, Save, Sword, Hand, UserCircle, Music, Award,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  skinsApi, PlayerResponse, SkinEntry,
  POPULAR_PAINT_IDS,
} from '@/services/skinsApi';
import {
  WEAPONS, KNIVES, GLOVES, AGENTS, MUSIC_KITS, COINS,
  KNIFE_PAINTS, GLOVE_PAINTS,
  type WeaponCategory, type WeaponDef,
} from '@/data/cs2Catalog';
import { cs2CatalogApi, findBaseWeaponImage, findCatalogSkinImage, normalizeCatalogPaintOptions } from '@/services/cs2CatalogApi';
import SkinModuleTabs, { type ModuleTab } from '@/components/inventory/SkinModuleTabs';
import TeamToggle from '@/components/inventory/TeamToggle';
import WeaponCategoryRail from '@/components/inventory/WeaponCategoryRail';
import InventoryCard from '@/components/inventory/InventoryCard';
import WeaponCollectionModal from '@/components/inventory/WeaponCollectionModal';

const PLACEHOLDER = '/placeholder.svg';

const AGENT_IMAGE_MATCH: Record<string, string[]> = {
  special_agent_ava: ['special agent ava'],
  operator_agent_ctm: ['operator'],
  cmdr_mae_dead_cold: ['dead cold', 'mae'],
  swat_female: ['farlow'],
  seal_frogman: ['seal team 6 soldier'],
  ctm_gendarmerie_variantc: ['chem-haz capitaine'],
  ctm_st6_variante: ['ricksaw'],
  ctm_fbi_variantf: ['markus delrow', 'fbi hrt'],
  ctm_sas_variantf: ['b squadron officer', 'sas'],
  sir_bloody_silent_darryl: ['silent darryl', 'bloody darryl'],
  sir_bloody_miami_darryl: ['miami darryl'],
  vypa_sista_of_the_revolution: ['vypa'],
  ground_rebel_elite_crew: ['ground rebel'],
  doctor_romanov: ['doctor romanov'],
  tm_leet_variantg: ['muhlik'],
  tm_professional_varf: ['getaway sally', 'sally'],
  tm_phoenix_varianti: ['street soldier'],
};

const normalizeText = (value?: string | null) => (value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const Skins = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const steamId = user?.steamId;

  const [moduleTab, setModuleTab] = useState<ModuleTab>('skins');
  const [team, setTeam] = useState(2);
  const [category, setCategory] = useState<WeaponCategory>('rifles');
  const [selectedWeapon, setSelectedWeapon] = useState<WeaponDef | null>(null);
  const [selectedKnife, setSelectedKnife] = useState('');
  const [selectedKnifePaint, setSelectedKnifePaint] = useState(0);
  const [selectedGlove, setSelectedGlove] = useState(0);
  const [selectedGlovePaint, setSelectedGlovePaint] = useState(0);
  const [selectedAgentCt, setSelectedAgentCt] = useState('');
  const [selectedAgentT, setSelectedAgentT] = useState('');

  const { data: playerData, isLoading, isError, error, refetch } = useQuery<PlayerResponse>({
    queryKey: ['wp-player', steamId],
    queryFn: () => skinsApi.getPlayer(steamId!),
    enabled: !!steamId,
    retry: 1,
    staleTime: 30_000,
  });

  const { data: remoteSkins = [] } = useQuery({
    queryKey: ['cs2-remote-skins'],
    queryFn: cs2CatalogApi.getSkins,
    staleTime: 1000 * 60 * 60 * 6,
    gcTime: 1000 * 60 * 60 * 12,
    retry: 1,
  });

  const { data: remoteAgents = [] } = useQuery({
    queryKey: ['cs2-remote-agents'],
    queryFn: cs2CatalogApi.getAgents,
    staleTime: 1000 * 60 * 60 * 6,
    gcTime: 1000 * 60 * 60 * 12,
    retry: 1,
  });

  const { data: remoteBaseWeapons = [] } = useQuery({
    queryKey: ['cs2-remote-base-weapons'],
    queryFn: cs2CatalogApi.getBaseWeapons,
    staleTime: 1000 * 60 * 60 * 24,
    gcTime: 1000 * 60 * 60 * 24,
    retry: 1,
  });

  const knifeDefById = useMemo(() => new Map(KNIVES.map((knife) => [knife.id, knife.defindex || 0])), []);

  const getEquippedSkin = useCallback((defindex: number): SkinEntry | undefined => {
    return playerData?.skins?.find((skin) => skin.weapon_defindex === defindex && skin.weapon_team === team);
  }, [playerData, team]);

  useEffect(() => {
    if (!playerData) return;
    const knifeForTeam = playerData.knife?.find((knife) => knife.weapon_team === team) ?? playerData.knife?.[0];
    const gloveForTeam = playerData.gloves?.find((glove) => glove.weapon_team === team) ?? playerData.gloves?.[0];
    const knifeDefindex = knifeForTeam?.knife ? knifeDefById.get(knifeForTeam.knife) : 0;

    setSelectedKnife(knifeForTeam?.knife || '');
    setSelectedKnifePaint(
      knifeDefindex
        ? playerData.skins?.find((skin) => skin.weapon_team === team && skin.weapon_defindex === knifeDefindex)?.weapon_paint_id || 0
        : 0,
    );

    setSelectedGlove(gloveForTeam?.weapon_defindex || 0);
    setSelectedGlovePaint(
      gloveForTeam?.weapon_defindex
        ? playerData.skins?.find((skin) => skin.weapon_team === team && skin.weapon_defindex === gloveForTeam.weapon_defindex)?.weapon_paint_id || 0
        : 0,
    );

    setSelectedAgentCt(playerData.agents?.agent_ct || '');
    setSelectedAgentT(playerData.agents?.agent_t || '');
  }, [playerData, team, knifeDefById]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['wp-player'] });

  const saveSkinMut = useMutation({
    mutationFn: (data: { defindex: number; paintId: number; wear: number }) =>
      skinsApi.setSkin({ steamid: steamId!, weapon_team: team, weapon_defindex: data.defindex, weapon_paint_id: data.paintId, weapon_wear: data.wear }),
    onSuccess: () => { invalidate(); toast.success('Skin хадгалагдлаа!'); setSelectedWeapon(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteSkinMut = useMutation({
    mutationFn: (data: { defindex: number }) =>
      skinsApi.deleteSkin({ steamid: steamId!, weapon_team: team, weapon_defindex: data.defindex }),
    onSuccess: () => { invalidate(); toast.success('Skin устгагдлаа'); setSelectedWeapon(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  const saveKnifeMut = useMutation({
    mutationFn: async () => {
      await skinsApi.setKnife(steamId!, selectedKnife, team);
      const knifeDefindex = selectedKnife ? knifeDefById.get(selectedKnife) : 0;
      if (knifeDefindex && selectedKnifePaint > 0) {
        await skinsApi.setSkin({
          steamid: steamId!,
          weapon_team: team,
          weapon_defindex: knifeDefindex,
          weapon_paint_id: selectedKnifePaint,
          weapon_wear: 0.01,
        });
      }
    },
    onSuccess: () => { invalidate(); toast.success('Knife хадгалагдлаа!'); },
    onError: (e: Error) => toast.error(e.message),
  });

  const saveGlovesMut = useMutation({
    mutationFn: async () => {
      await skinsApi.setGloves(steamId!, selectedGlove, team);
      if (selectedGlove > 0 && selectedGlovePaint > 0) {
        await skinsApi.setSkin({
          steamid: steamId!,
          weapon_team: team,
          weapon_defindex: selectedGlove,
          weapon_paint_id: selectedGlovePaint,
          weapon_wear: 0.01,
        });
      }
    },
    onSuccess: () => { invalidate(); toast.success('Gloves хадгалагдлаа!'); },
    onError: (e: Error) => toast.error(e.message),
  });

  const saveAgentsMut = useMutation({
    mutationFn: () => {
      const ctAllowed = AGENTS.some((agent) => agent.team === 'ct' && agent.id === selectedAgentCt) ? selectedAgentCt : '';
      const tAllowed = AGENTS.some((agent) => agent.team === 't' && agent.id === selectedAgentT) ? selectedAgentT : '';
      return skinsApi.setAgents(steamId!, ctAllowed, tAllowed);
    },
    onSuccess: () => { invalidate(); toast.success('Agents хадгалагдлаа!'); },
    onError: (e: Error) => toast.error(e.message),
  });

  const filteredWeapons = useMemo(() => {
    return WEAPONS.filter((weapon) => {
      if (weapon.category !== category) return false;
      if (weapon.team === 'both') return true;
      return weapon.team === (team === 2 ? 't' : 'ct');
    });
  }, [category, team]);

  const ctAgents = useMemo(() => AGENTS.filter((agent) => agent.team === 'ct'), []);
  const tAgents = useMemo(() => AGENTS.filter((agent) => agent.team === 't'), []);

  const baseWeaponImageMap = useMemo(() => {
    const map = new Map<number, string>();
    remoteBaseWeapons.forEach((item) => {
      if (item.image) map.set(item.def_index, item.image);
    });
    return map;
  }, [remoteBaseWeapons]);

  const knifeBaseImageMap = useMemo(() => {
    const map = new Map<string, string>();
    remoteSkins.forEach((item) => {
      if (item.weapon?.id && item.image && item.weapon.id.startsWith('weapon_knife') && !map.has(item.weapon.id)) {
        map.set(item.weapon.id, item.image);
      }
      if (item.weapon?.id === 'weapon_bayonet' && item.image && !map.has(item.weapon.id)) {
        map.set(item.weapon.id, item.image);
      }
    });
    return map;
  }, [remoteSkins]);

  const gloveBaseImageMap = useMemo(() => {
    const map = new Map<number, string>();
    remoteSkins.forEach((item) => {
      if (item.weapon?.weapon_id >= 5027 && item.weapon?.weapon_id <= 5038 && item.image && !map.has(item.weapon.weapon_id)) {
        map.set(item.weapon.weapon_id, item.image);
      }
    });
    return map;
  }, [remoteSkins]);

  const weaponPaintNameMap = useMemo(() => {
    const map = new Map<string, string>();
    remoteSkins.forEach((item) => {
      const paintId = Number(item.paint_index);
      if (Number.isFinite(paintId) && paintId > 0) {
        map.set(`${item.weapon.weapon_id}:${paintId}`, item.pattern?.name || item.name);
      }
    });
    return map;
  }, [remoteSkins]);

  const agentImageMap = useMemo(() => {
    const map = new Map<string, string>();
    AGENTS.forEach((agent) => {
      const tokens = AGENT_IMAGE_MATCH[agent.id] || [agent.name];
      const match = remoteAgents.find((remoteAgent) => {
        const haystacks = [
          normalizeText(remoteAgent.name),
          normalizeText(remoteAgent.original?.name),
        ];
        return tokens.some((token) => {
          const normalizedToken = normalizeText(token);
          return haystacks.some((hay) => hay.includes(normalizedToken));
        });
      });
      if (match?.image) map.set(agent.id, match.image);
    });
    return map;
  }, [remoteAgents]);

  const getBaseImage = useCallback((defindex: number) => {
    return baseWeaponImageMap.get(defindex) || findBaseWeaponImage(remoteBaseWeapons, defindex) || PLACEHOLDER;
  }, [baseWeaponImageMap, remoteBaseWeapons]);

  const getWeaponCardImage = useCallback((weapon: WeaponDef, equipped?: SkinEntry) => {
    if (equipped) {
      return findCatalogSkinImage(remoteSkins, weapon.defindex, equipped.weapon_paint_id) || getBaseImage(weapon.defindex);
    }
    return getBaseImage(weapon.defindex);
  }, [getBaseImage, remoteSkins]);

  const getWeaponSubtitle = useCallback((weapon: WeaponDef, equipped?: SkinEntry) => {
    if (!equipped) return undefined;
    return weaponPaintNameMap.get(`${weapon.defindex}:${equipped.weapon_paint_id}`)
      || POPULAR_PAINT_IDS[weapon.defindex]?.find((paint) => paint.id === equipped.weapon_paint_id)?.name
      || `#${equipped.weapon_paint_id}`;
  }, [weaponPaintNameMap]);

  const knifeFinishOptions = useMemo(() => {
    const dynamic = selectedKnife
      ? normalizeCatalogPaintOptions(remoteSkins, (item) => item.weapon?.id === selectedKnife)
      : [];
    if (dynamic.length > 0) return dynamic;
    return KNIFE_PAINTS.map((paint) => ({ id: paint.id, name: paint.name, rarity: paint.rarity, image: undefined }));
  }, [remoteSkins, selectedKnife]);

  const gloveFinishOptions = useMemo(() => {
    const dynamic = selectedGlove > 0
      ? normalizeCatalogPaintOptions(remoteSkins, (item) => item.weapon?.weapon_id === selectedGlove)
      : [];
    if (dynamic.length > 0) return dynamic;
    return (GLOVE_PAINTS[selectedGlove] || []).map((paint) => ({ id: paint.id, name: paint.name, rarity: paint.rarity, image: undefined }));
  }, [remoteSkins, selectedGlove]);

  const knifePreview = useMemo(() => {
    const selectedOption = knifeFinishOptions.find((paint) => paint.id === selectedKnifePaint);
    return selectedOption?.image || knifeBaseImageMap.get(selectedKnife) || PLACEHOLDER;
  }, [knifeFinishOptions, selectedKnife, selectedKnifePaint, knifeBaseImageMap]);

  const glovePreview = useMemo(() => {
    const selectedOption = gloveFinishOptions.find((paint) => paint.id === selectedGlovePaint);
    return selectedOption?.image || gloveBaseImageMap.get(selectedGlove) || PLACEHOLDER;
  }, [gloveFinishOptions, gloveBaseImageMap, selectedGlove, selectedGlovePaint]);

  const currentKnifeName = useMemo(() => {
    const currentKnife = playerData?.knife?.find((entry) => entry.weapon_team === team) ?? playerData?.knife?.[0];
    return KNIVES.find((knife) => knife.id === currentKnife?.knife)?.name || 'Default';
  }, [playerData, team]);

  const currentGloveName = useMemo(() => {
    const currentGlove = playerData?.gloves?.find((entry) => entry.weapon_team === team) ?? playerData?.gloves?.[0];
    return GLOVES.find((glove) => glove.defindex === currentGlove?.weapon_defindex)?.name || 'Default';
  }, [playerData, team]);

  if (!user || !steamId) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <LogIn className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg font-display font-semibold text-foreground mb-2">Sign in required</p>
          <p className="text-muted-foreground">Steam-ээр нэвтэрч skin тохируулна уу.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-3 sm:px-4 py-4 max-w-7xl">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-3">
            {user.avatarUrl && <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-lg" />}
            <div>
              <h1 className="font-display font-bold text-xl sm:text-2xl text-foreground"><span className="text-gradient">Inventory</span></h1>
              <p className="text-[10px] text-muted-foreground font-mono">{steamId}</p>
            </div>
          </div>
          <button onClick={() => refetch()} className="bg-muted/50 text-muted-foreground px-3 py-2 rounded-lg text-xs flex items-center gap-2 hover:text-foreground transition-colors border border-border/20">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        <div className="flex items-start gap-2 p-2.5 rounded-lg bg-primary/5 border border-primary/20 mb-4 text-[11px]">
          <Info className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
          <p className="text-muted-foreground">Skin сонгоод хадгалсны дараа тоглоом дотор <code className="bg-muted px-1 py-0.5 rounded text-[9px]">!wp</code> гэж бичнэ үү.</p>
        </div>

        <div className="mb-4">
          <SkinModuleTabs active={moduleTab} onChange={setModuleTab} />
        </div>

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading...</p>
          </div>
        )}
        {isError && (
          <div className="card-glossy p-6 text-center border border-destructive/30">
            <AlertTriangle className="h-10 w-10 text-destructive mx-auto mb-3" />
            <p className="font-display font-semibold text-foreground mb-2">Backend-тэй холбогдож чадсангүй</p>
            <p className="text-sm text-muted-foreground mb-4">{(error as Error)?.message}</p>
            <button onClick={() => refetch()} className="gradient-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold">Дахин оролдох</button>
          </div>
        )}

        {playerData && !isLoading && !isError && moduleTab === 'skins' && (
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="flex flex-col gap-3 shrink-0">
              <TeamToggle team={team} onChange={setTeam} />
              <WeaponCategoryRail active={category} onChange={setCategory} />
            </div>

            <div className="flex-1 min-w-0">
              {(category === 'pistols' || category === 'smgs' || category === 'rifles' || category === 'heavy') && (
                <>
                  <p className="text-xs text-muted-foreground mb-2 font-semibold uppercase tracking-wider">{category} · {team === 2 ? 'Terrorist' : 'Counter-Terrorist'}</p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-2">
                    {filteredWeapons.map((weapon) => {
                      const equipped = getEquippedSkin(weapon.defindex);
                      return (
                        <InventoryCard
                          key={weapon.defindex}
                          name={weapon.name}
                          subtitle={getWeaponSubtitle(weapon, equipped)}
                          image={getWeaponCardImage(weapon, equipped)}
                          fallbackImage={getBaseImage(weapon.defindex)}
                          isEquipped={!!equipped}
                          onClick={() => setSelectedWeapon(weapon)}
                        />
                      );
                    })}
                  </div>
                  {filteredWeapons.length === 0 && <div className="text-center py-12 text-muted-foreground text-sm">Энэ team/category-д weapon олдсонгүй</div>}
                </>
              )}

              {category === 'knives' && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-semibold uppercase tracking-wider">Knife сонгох · {currentKnifeName}</p>
                  {selectedKnife && (
                    <div className="flex justify-center mb-4">
                      <div className="bg-gradient-to-b from-muted/20 to-transparent rounded-2xl p-6 w-56 h-40 flex items-center justify-center border border-border/20">
                        <img src={knifePreview} alt="knife preview" className="max-w-full max-h-full object-contain drop-shadow-xl" onError={(e) => { e.currentTarget.src = PLACEHOLDER; }} />
                      </div>
                    </div>
                  )}
                  <p className="text-[10px] text-muted-foreground mb-1.5 uppercase">Knife Type</p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-2 mb-4">
                    <InventoryCard name="Default" isSelected={!selectedKnife} onClick={() => { setSelectedKnife(''); setSelectedKnifePaint(0); }} fallbackIcon={<Sword className="h-8 w-8 text-muted-foreground" />} size="sm" />
                    {KNIVES.map((knife) => (
                      <InventoryCard
                        key={knife.id}
                        name={knife.name}
                        image={knifeBaseImageMap.get(knife.id)}
                        fallbackImage={PLACEHOLDER}
                        isSelected={selectedKnife === knife.id}
                        isEquipped={currentKnifeName === knife.name}
                        onClick={() => { setSelectedKnife(knife.id); setSelectedKnifePaint(0); }}
                        size="sm"
                      />
                    ))}
                  </div>
                  {selectedKnife && (
                    <>
                      <p className="text-[10px] text-muted-foreground mb-1.5 uppercase">Finish</p>
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-2 mb-4">
                        {knifeFinishOptions.map((paint) => (
                          <InventoryCard
                            key={paint.id}
                            name={paint.name}
                            subtitle={paint.rarity}
                            image={paint.image || knifeBaseImageMap.get(selectedKnife)}
                            fallbackImage={knifeBaseImageMap.get(selectedKnife) || PLACEHOLDER}
                            isSelected={selectedKnifePaint === paint.id}
                            rarity={paint.rarity}
                            onClick={() => setSelectedKnifePaint(paint.id)}
                            size="sm"
                          />
                        ))}
                      </div>
                    </>
                  )}
                  <button onClick={() => saveKnifeMut.mutate()} disabled={saveKnifeMut.isPending} className="gradient-primary text-primary-foreground px-5 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 hover:opacity-90 disabled:opacity-50">
                    {saveKnifeMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Хадгалах
                  </button>
                </div>
              )}

              {category === 'gloves' && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-semibold uppercase tracking-wider">Gloves сонгох · {currentGloveName}</p>
                  {selectedGlove > 0 && (
                    <div className="flex justify-center mb-4">
                      <div className="bg-gradient-to-b from-muted/20 to-transparent rounded-2xl p-6 w-56 h-40 flex items-center justify-center border border-border/20">
                        <img src={glovePreview} alt="glove preview" className="max-w-full max-h-full object-contain drop-shadow-xl" onError={(e) => { e.currentTarget.src = PLACEHOLDER; }} />
                      </div>
                    </div>
                  )}
                  <p className="text-[10px] text-muted-foreground mb-1.5 uppercase">Glove Type</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 mb-4">
                    <InventoryCard name="Default" isSelected={!selectedGlove} onClick={() => { setSelectedGlove(0); setSelectedGlovePaint(0); }} fallbackIcon={<Hand className="h-8 w-8 text-muted-foreground" />} size="sm" />
                    {GLOVES.map((glove) => (
                      <InventoryCard
                        key={glove.defindex}
                        name={glove.name}
                        image={gloveBaseImageMap.get(glove.defindex)}
                        fallbackImage={PLACEHOLDER}
                        isSelected={selectedGlove === glove.defindex}
                        isEquipped={currentGloveName === glove.name}
                        onClick={() => { setSelectedGlove(glove.defindex); setSelectedGlovePaint(0); }}
                        fallbackIcon={<Hand className="h-8 w-8 text-muted-foreground" />}
                        size="sm"
                      />
                    ))}
                  </div>
                  {selectedGlove > 0 && gloveFinishOptions.length > 0 && (
                    <>
                      <p className="text-[10px] text-muted-foreground mb-1.5 uppercase">Finish</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 mb-4">
                        {gloveFinishOptions.map((paint) => (
                          <InventoryCard
                            key={paint.id}
                            name={paint.name}
                            subtitle={paint.rarity}
                            image={paint.image || gloveBaseImageMap.get(selectedGlove)}
                            fallbackImage={gloveBaseImageMap.get(selectedGlove) || PLACEHOLDER}
                            isSelected={selectedGlovePaint === paint.id}
                            rarity={paint.rarity}
                            onClick={() => setSelectedGlovePaint(paint.id)}
                            fallbackIcon={<Hand className="h-6 w-6 text-muted-foreground" />}
                            size="sm"
                          />
                        ))}
                      </div>
                    </>
                  )}
                  <button onClick={() => saveGlovesMut.mutate()} disabled={saveGlovesMut.isPending} className="gradient-primary text-primary-foreground px-5 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 hover:opacity-90 disabled:opacity-50">
                    {saveGlovesMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Хадгалах
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {playerData && !isLoading && !isError && moduleTab === 'agents' && (
          <div>
            <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">Одоогийн: CT — {playerData.agents?.agent_ct || 'Default'} · T — {playerData.agents?.agent_t || 'Default'}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <div>
                <p className="text-xs font-bold text-blue-400 mb-2 uppercase">Counter-Terrorist Agents</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <InventoryCard name="Default" isSelected={!selectedAgentCt} onClick={() => setSelectedAgentCt('')} fallbackIcon={<UserCircle className="h-8 w-8 text-muted-foreground" />} />
                  {ctAgents.map((agent) => (
                    <InventoryCard
                      key={agent.id}
                      name={agent.name}
                      image={agentImageMap.get(agent.id)}
                      fallbackImage={PLACEHOLDER}
                      isSelected={selectedAgentCt === agent.id}
                      isEquipped={playerData.agents?.agent_ct === agent.id}
                      onClick={() => setSelectedAgentCt(agent.id)}
                      fallbackIcon={<UserCircle className="h-8 w-8 text-blue-400/50" />}
                      badge="CT"
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-amber-400 mb-2 uppercase">Terrorist Agents</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <InventoryCard name="Default" isSelected={!selectedAgentT} onClick={() => setSelectedAgentT('')} fallbackIcon={<UserCircle className="h-8 w-8 text-muted-foreground" />} />
                  {tAgents.map((agent) => (
                    <InventoryCard
                      key={agent.id}
                      name={agent.name}
                      image={agentImageMap.get(agent.id)}
                      fallbackImage={PLACEHOLDER}
                      isSelected={selectedAgentT === agent.id}
                      isEquipped={playerData.agents?.agent_t === agent.id}
                      onClick={() => setSelectedAgentT(agent.id)}
                      fallbackIcon={<UserCircle className="h-8 w-8 text-amber-400/50" />}
                      badge="T"
                    />
                  ))}
                </div>
              </div>
            </div>
            <button onClick={() => saveAgentsMut.mutate()} disabled={saveAgentsMut.isPending} className="gradient-primary text-primary-foreground px-5 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 hover:opacity-90 disabled:opacity-50 mt-5">
              {saveAgentsMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Хадгалах
            </button>
          </div>
        )}

        {playerData && !isLoading && !isError && moduleTab === 'music' && (
          <div>
            <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider font-semibold">Music Kits</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2">
              {MUSIC_KITS.map((musicKit) => (
                <InventoryCard key={musicKit.id} name={musicKit.name} subtitle={musicKit.artist} fallbackIcon={<Music className="h-8 w-8 text-primary/50" />} />
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4">Music kit хадгалах нь удахгүй нэмэгдэнэ.</p>
          </div>
        )}

        {playerData && !isLoading && !isError && moduleTab === 'coins' && (
          <div>
            <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider font-semibold">Coins & Pins</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2">
              {COINS.map((coin) => (
                <InventoryCard key={coin.id} name={coin.name} subtitle={coin.type.replace('_', ' ')} fallbackIcon={<Award className="h-8 w-8 text-yellow-500/50" />} />
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4">Coin/pin хадгалах нь удахгүй нэмэгдэнэ.</p>
          </div>
        )}

        {selectedWeapon && playerData && (
          <WeaponCollectionModal
            weapon={selectedWeapon}
            team={team}
            equipped={getEquippedSkin(selectedWeapon.defindex)}
            onSave={(paintId, wear) => saveSkinMut.mutate({ defindex: selectedWeapon.defindex, paintId, wear })}
            onDelete={() => deleteSkinMut.mutate({ defindex: selectedWeapon.defindex })}
            saving={saveSkinMut.isPending}
            deleting={deleteSkinMut.isPending}
            onClose={() => setSelectedWeapon(null)}
          />
        )}
      </div>
    </Layout>
  );
};

export default Skins;
