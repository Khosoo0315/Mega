import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface InventoryCardProps {
  name: string;
  subtitle?: string;
  image?: string;
  isSelected?: boolean;
  isEquipped?: boolean;
  rarity?: string;
  badge?: string;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  fallbackIcon?: React.ReactNode;
  fallbackImage?: string;
}

const rarityBorder: Record<string, string> = {
  Covert: 'border-b-red-500',
  Classified: 'border-b-pink-500',
  Restricted: 'border-b-purple-500',
  'Mil-Spec': 'border-b-blue-500',
  Industrial: 'border-b-cyan-500',
  Extraordinary: 'border-b-yellow-500',
};

const PLACEHOLDER = '/placeholder.svg';

export default function InventoryCard({
  name, subtitle, image, isSelected, isEquipped, rarity, badge, onClick, size = 'md', fallbackIcon, fallbackImage,
}: InventoryCardProps) {
  const h = size === 'sm' ? 'h-20' : size === 'lg' ? 'h-36' : 'h-28';
  const [src, setSrc] = useState<string | undefined>(image || fallbackImage || PLACEHOLDER);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setSrc(image || fallbackImage || PLACEHOLDER);
    setImageFailed(false);
  }, [image, fallbackImage]);

  const showImage = !!src && !imageFailed;

  return (
    <button
      onClick={onClick}
      className={cn(
        'group relative flex flex-col items-center rounded-lg border-2 border-b-[3px] transition-all duration-200 overflow-hidden cursor-pointer',
        'bg-[hsl(220,15%,12%)] hover:bg-[hsl(220,15%,16%)]',
        isSelected
          ? 'border-primary ring-1 ring-primary/40 shadow-[0_0_12px_hsl(var(--primary)/0.25)]'
          : rarity && rarityBorder[rarity]
            ? `border-border/20 ${rarityBorder[rarity]}`
            : 'border-border/20 border-b-border/30',
        isEquipped && !isSelected && 'border-green-500/40 border-b-green-500'
      )}
    >
      {isEquipped && (
        <span className="absolute top-1 right-1 z-10 bg-green-500 text-[8px] text-white font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
          <Check className="h-2.5 w-2.5" /> Equipped
        </span>
      )}
      {badge && (
        <span className={cn(
          'absolute top-1 left-1 z-10 text-[9px] font-bold px-1.5 py-0.5 rounded',
          badge === 'T' ? 'bg-amber-500/20 text-amber-400' : 'bg-blue-500/20 text-blue-400'
        )}>
          {badge}
        </span>
      )}
      <div className={cn('w-full flex items-center justify-center p-2', h)}>
        {showImage ? (
          <img
            src={src}
            alt={name}
            className="max-w-full max-h-full object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-200"
            loading="lazy"
            onError={() => {
              if (fallbackImage && src !== fallbackImage) {
                setSrc(fallbackImage);
                return;
              }
              if (src !== PLACEHOLDER) {
                setSrc(PLACEHOLDER);
                return;
              }
              setImageFailed(true);
            }}
          />
        ) : (
          fallbackIcon || <div className="w-10 h-10 rounded bg-muted/50" />
        )}
      </div>
      <div className="w-full px-1.5 pb-2 text-center">
        <p className="text-[11px] font-semibold text-foreground/90 truncate leading-tight">{name}</p>
        {subtitle && (
          <p className="text-[9px] text-muted-foreground truncate leading-tight mt-0.5">{subtitle}</p>
        )}
      </div>
      {isSelected && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="bg-primary rounded-full p-1 shadow-lg">
            <Check className="h-4 w-4 text-primary-foreground" />
          </div>
        </div>
      )}
    </button>
  );
}
