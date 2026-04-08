import { cn } from '@/lib/utils';
import { Crosshair, UserCircle, Music, Award } from 'lucide-react';

export type ModuleTab = 'skins' | 'agents' | 'music' | 'coins';

const TABS: { id: ModuleTab; label: string; icon: React.ReactNode }[] = [
  { id: 'skins', label: 'Skins', icon: <Crosshair className="h-5 w-5" /> },
  { id: 'agents', label: 'Agents', icon: <UserCircle className="h-5 w-5" /> },
  { id: 'music', label: 'Music Kit', icon: <Music className="h-5 w-5" /> },
  { id: 'coins', label: 'Coins', icon: <Award className="h-5 w-5" /> },
];

interface Props {
  active: ModuleTab;
  onChange: (tab: ModuleTab) => void;
}

export default function SkinModuleTabs({ active, onChange }: Props) {
  return (
    <div className="flex gap-1 bg-[hsl(220,15%,10%)] p-1 rounded-xl overflow-x-auto">
      {TABS.map(t => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            'flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-display font-semibold whitespace-nowrap transition-all',
            active === t.id
              ? 'gradient-primary text-primary-foreground shadow-lg'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
          )}
        >
          {t.icon}
          <span className="hidden sm:inline">{t.label}</span>
        </button>
      ))}
    </div>
  );
}
