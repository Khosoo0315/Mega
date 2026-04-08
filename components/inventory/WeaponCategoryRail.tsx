import { cn } from '@/lib/utils';
import { WEAPON_CATEGORIES, type WeaponCategory } from '@/data/cs2Catalog';
import { Crosshair, Shield, Zap, Target, Sword, Hand } from 'lucide-react';

const ICONS: Record<WeaponCategory, React.ReactNode> = {
  pistols: <Crosshair className="h-4 w-4" />,
  smgs: <Zap className="h-4 w-4" />,
  rifles: <Target className="h-4 w-4" />,
  heavy: <Shield className="h-4 w-4" />,
  knives: <Sword className="h-4 w-4" />,
  gloves: <Hand className="h-4 w-4" />,
};

interface Props {
  active: WeaponCategory;
  onChange: (cat: WeaponCategory) => void;
}

export default function WeaponCategoryRail({ active, onChange }: Props) {
  return (
    <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible bg-[hsl(220,15%,10%)] rounded-xl p-1.5 lg:w-[140px] shrink-0">
      {WEAPON_CATEGORIES.map(cat => (
        <button
          key={cat.id}
          onClick={() => onChange(cat.id)}
          className={cn(
            'flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all',
            active === cat.id
              ? 'bg-primary/15 text-primary border border-primary/30'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/20 border border-transparent'
          )}
        >
          {ICONS[cat.id]}
          <span>{cat.label}</span>
        </button>
      ))}
    </div>
  );
}
