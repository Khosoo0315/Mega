import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Layout from '@/components/Layout';
import ServerCard from '@/components/ServerCard';
import { serverService } from '@/services/api';
import { Search, Loader2 } from 'lucide-react';

const categoryLabels: Record<string, string> = {
  all: 'All Servers',
  casual: 'Casual Public',
  match5v5: 'Match 5x5',
  retake: 'Retake',
  special: 'Special / Rent',
  movement: 'Movement / Surf',
};
const categories = Object.keys(categoryLabels);

const Servers = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [search, setSearch] = useState('');

  // Trigger live status update on mount
  useQuery({
    queryKey: ['servers-live'],
    queryFn: serverService.queryLiveStatus,
    staleTime: 25000,
  });

  const { data: servers = [], isLoading } = useQuery({
    queryKey: ['servers'],
    queryFn: serverService.getServers,
    refetchInterval: 30000,
  });

  const filtered = servers
    .filter(s => activeCategory === 'all' || s.category === activeCategory)
    .filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="font-display font-bold text-3xl mb-6"><span className="text-gradient">Server</span> List</h1>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 flex-1 max-w-md">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input type="text" placeholder="Search servers..." value={search} onChange={e => setSearch(e.target.value)}
              className="bg-transparent text-sm outline-none w-full placeholder:text-muted-foreground" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}>
              {categoryLabels[cat]}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(s => (
              <ServerCard key={s.id} server={{
                id: s.id, name: s.name, ip: s.ip, port: s.port,
                map: s.map || 'de_dust2',
                currentPlayers: s.current_players || 0,
                maxPlayers: s.max_players || 20,
                status: (s.status as any) || 'offline',
                category: (s.category || 'casual') as any,
                tags: s.tags || [],
              }} />
            ))}
          </div>
        )}
        {!isLoading && filtered.length === 0 && <p className="text-center py-16 text-muted-foreground">No servers found.</p>}
      </div>
    </Layout>
  );
};

export default Servers;
