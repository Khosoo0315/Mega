import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const HeroBanner = () => {
  const [current, setCurrent] = useState(0);

  const { data: banners = [] } = useQuery({
    queryKey: ['banners-active'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('banners')
        .select('*')
        .eq('is_active', true)
        .order('sort_order');
      if (error) throw error;
      return data || [];
    },
  });

  const next = useCallback(() => {
    if (banners.length > 0) setCurrent(c => (c + 1) % banners.length);
  }, [banners.length]);

  const prev = useCallback(() => {
    if (banners.length > 0) setCurrent(c => (c - 1 + banners.length) % banners.length);
  }, [banners.length]);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [banners.length, next]);

  if (banners.length === 0) return null;

  const banner = banners[current];

  return (
    <div className="relative w-full overflow-hidden rounded-xl mb-8 group">
      <div className="relative aspect-[21/7] sm:aspect-[21/6] w-full">
        {banners.map((b, i) => (
          <div key={b.id}
            className={`absolute inset-0 transition-opacity duration-700 ${i === current ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            {b.link_url ? (
              <a href={b.link_url} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
                <img src={b.image_url} alt={b.title || 'Banner'} className="w-full h-full object-cover" />
              </a>
            ) : (
              <img src={b.image_url} alt={b.title || 'Banner'} className="w-full h-full object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
            {b.title && (
              <div className="absolute bottom-4 left-4">
                <h3 className="font-display font-bold text-lg sm:text-xl text-foreground drop-shadow-lg">{b.title}</h3>
              </div>
            )}
          </div>
        ))}
      </div>

      {banners.length > 1 && (
        <>
          <button onClick={prev}
            className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/60 backdrop-blur-sm text-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background/80">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={next}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/60 backdrop-blur-sm text-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background/80">
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
            {banners.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-primary w-5' : 'bg-foreground/40 hover:bg-foreground/60'}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default HeroBanner;
