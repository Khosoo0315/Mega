import { cn } from '@/lib/utils';

interface Props {
  team: number; // 2=T, 3=CT
  onChange: (team: number) => void;
}

export default function TeamToggle({ team, onChange }: Props) {
  return (
    <div className="flex bg-[hsl(220,15%,10%)] rounded-lg p-0.5 w-fit">
      <button
        onClick={() => onChange(2)}
        className={cn(
          'px-5 py-2 rounded-md text-sm font-bold transition-all',
          team === 2
            ? 'bg-amber-500/20 text-amber-400 shadow-inner'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        T
      </button>
      <button
        onClick={() => onChange(3)}
        className={cn(
          'px-5 py-2 rounded-md text-sm font-bold transition-all',
          team === 3
            ? 'bg-blue-500/20 text-blue-400 shadow-inner'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        CT
      </button>
    </div>
  );
}
