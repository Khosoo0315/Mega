import { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, Save, Trash2, Loader2, Search } from 'lucide-react';
import { POPULAR_PAINT_IDS } from '@/services/skinsApi';
import { type WeaponDef } from '@/data/cs2Catalog';
import { cs2CatalogApi, normalizeCatalogPaintOptions } from '@/services/cs2CatalogApi';
import InventoryCard from './InventoryCard';
import type { SkinEntry } from '@/services/skinsApi';

interface Props {
  weapon: WeaponDef;
  team: number;
  equipped?: SkinEntry;
  onSave: (paintId: number, wear: number) => void;
  onDelete: () => void;
  saving?: boolean;
  deleting?: boolean;
  onClose: () => void;
}

const WEARS = [
  { value: 0.01, label: 'Factory New' },
  { value: 0.10, label: 'Minimal Wear' },
  { value: 0.25, label: 'Field-Tested' },
  { value: 0.40, label: 'Well-Worn' },
  { value: 0.75, label: 'Battle-Scarred' },
];

const PLACEHOLDER = '/placeholder.svg';

export default function WeaponCollectionModal({ weapon, team, equipped, onSave, onDelete, saving, deleting, onClose }: Props) {
  const { data: remoteSkins = [] } = useQuery({
    queryKey: ['cs2-remote-skins-modal'],
    queryFn: cs2CatalogApi.getSkins,
    staleTime: 1000 * 60 * 60 * 6,
    gcTime: 1000 * 60 * 60 * 12,
  });

  const { data: remoteBaseWeapons = [] } = useQuery({
    queryKey: ['cs2-remote-base-weapons-modal'],
    queryFn: cs2CatalogApi.getBaseWeapons,
    staleTime: 1000 * 60 * 60 * 24,
    gcTime: 1000 * 60 * 60 * 24,
  });

  const baseImage = useMemo(
    () => remoteBaseWeapons.find((item) => item.def_index === weapon.defindex)?.image || PLACEHOLDER,
    [remoteBaseWeapons, weapon.defindex],
  );

  const paints = useMemo(() => {
    const dynamic = normalizeCatalogPaintOptions(remoteSkins, (item) => item.weapon?.weapon_id === weapon.defindex);
    if (dynamic.length > 0) return dynamic;
    return (POPULAR_PAINT_IDS[weapon.defindex] || []).map((paint) => ({
      id: paint.id,
      name: paint.name,
      image: undefined,
      rarity: undefined,
      minFloat: undefined,
      maxFloat: undefined,
    }));
  }, [remoteSkins, weapon.defindex]);

  const [selectedPaint, setSelectedPaint] = useState(equipped?.weapon_paint_id || (paints[0]?.id ?? 0));
  const [wear, setWear] = useState(equipped?.weapon_wear || 0.01);
  const [search, setSearch] = useState('');
  const [previewSrc, setPreviewSrc] = useState<string>(baseImage);

  useEffect(() => {
    setSelectedPaint(equipped?.weapon_paint_id || (paints[0]?.id ?? 0));
    setWear(equipped?.weapon_wear || 0.01);
  }, [equipped?.weapon_paint_id, equipped?.weapon_wear, paints]);

  const filtered = useMemo(() => {
    if (!search) return paints;
    return paints.filter((paint) => paint.name.toLowerCase().includes(search.toLowerCase()));
  }, [paints, search]);

  const selectedOption = useMemo(
    () => paints.find((paint) => paint.id === selectedPaint),
    [paints, selectedPaint],
  );

  const selectedName = selectedOption?.name || `Paint #${selectedPaint}`;

  useEffect(() => {
    setPreviewSrc(selectedOption?.image || baseImage || PLACEHOLDER);
  }, [selectedOption?.image, baseImage]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-3xl max-h-[85vh] overflow-hidden rounded-2xl bg-[hsl(220,15%,10%)] border border-border/30 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border/20">
          <div>
            <h2 className="font-display font-bold text-lg text-foreground">{weapon.name}</h2>
            <p className="text-xs text-muted-foreground">Skin Collection · {team === 2 ? 'Terrorist' : 'Counter-Terrorist'}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted/30 text-muted-foreground hover:text-foreground transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex justify-center py-6 bg-gradient-to-b from-muted/10 to-transparent">
          <div className="w-72 h-44 flex items-center justify-center">
            <img
              src={previewSrc}
              alt={selectedName}
              className="max-w-full max-h-full object-contain drop-shadow-2xl"
              onError={(e) => {
                const target = e.currentTarget;
                if (target.src !== `${window.location.origin}${PLACEHOLDER}`) {
                  target.src = baseImage || PLACEHOLDER;
                } else if (baseImage && target.src !== baseImage) {
                  target.src = baseImage;
                }
              }}
            />
          </div>
        </div>

        <div className="px-5 pb-3 flex items-center justify-between flex-wrap gap-2">
          <div>
            <p className="text-sm font-semibold text-foreground">{selectedName}</p>
            <p className="text-[10px] text-muted-foreground">Paint ID: {selectedPaint}</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={wear}
              onChange={(e) => setWear(Number(e.target.value))}
              className="bg-muted/50 border border-border/30 rounded-lg px-3 py-1.5 text-xs text-foreground outline-none"
            >
              {WEARS.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="px-5 pb-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Skin хайх..."
              className="w-full bg-muted/30 border border-border/20 rounded-lg pl-9 pr-3 py-2 text-xs text-foreground outline-none focus:border-primary/40"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-4">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
            {filtered.map((paint) => (
              <InventoryCard
                key={paint.id}
                name={paint.name}
                image={paint.image || baseImage}
                fallbackImage={baseImage}
                isSelected={selectedPaint === paint.id}
                isEquipped={equipped?.weapon_paint_id === paint.id}
                size="sm"
                onClick={() => setSelectedPaint(paint.id)}
              />
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full text-center text-muted-foreground text-sm py-8">Skin олдсонгүй</div>
            )}
          </div>
        </div>

        <div className="px-5 py-4 border-t border-border/20 flex items-center justify-between gap-3">
          {equipped && (
            <button
              onClick={onDelete}
              disabled={deleting}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-destructive bg-destructive/10 hover:bg-destructive/20 border border-destructive/30 transition-colors disabled:opacity-50"
            >
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              Устгах
            </button>
          )}
          <button
            onClick={() => onSave(selectedPaint, wear)}
            disabled={saving || selectedPaint <= 0}
            className="ml-auto gradient-primary text-primary-foreground px-6 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 hover:opacity-90 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Хадгалах
          </button>
        </div>
      </div>
    </div>
  );
}
