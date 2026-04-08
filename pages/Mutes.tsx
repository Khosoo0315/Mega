import { useQuery } from '@tanstack/react-query';
import Layout from '@/components/Layout';
import { playerService } from '@/services/api';
import { VolumeX, Search, Loader2 } from 'lucide-react';
import { useState } from 'react';

const Mutes = () => {
  const [search, setSearch] = useState('');
  const { data: mutes = [], isLoading } = useQuery({
    queryKey: ['mutes'],
    queryFn: playerService.getMutes,
  });

  const filtered = mutes.filter(m =>
    m.player_name.toLowerCase().includes(search.toLowerCase()) || m.steam_id.includes(search)
  );

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="font-display font-bold text-3xl mb-6 flex items-center gap-3">
          <VolumeX className="h-8 w-8 text-primary" /> <span className="text-gradient">Muted</span> Players
        </h1>

        <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 max-w-md mb-6">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder="Search by name or Steam ID..." value={search} onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-sm outline-none w-full placeholder:text-muted-foreground" />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-3 px-4 font-medium">Player</th>
                  <th className="py-3 px-4 font-medium hidden sm:table-cell">Steam ID</th>
                  <th className="py-3 px-4 font-medium">Reason</th>
                  <th className="py-3 px-4 font-medium">Type</th>
                  <th className="py-3 px-4 font-medium hidden md:table-cell">Duration</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(mute => (
                  <tr key={mute.id} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-4 font-medium text-foreground">{mute.player_name}</td>
                    <td className="py-3 px-4 text-muted-foreground hidden sm:table-cell font-mono text-xs">{mute.steam_id}</td>
                    <td className="py-3 px-4 text-muted-foreground">{mute.reason}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-secondary/20 text-secondary capitalize">{mute.type}</span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">{mute.duration}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${mute.is_active ? 'bg-destructive/20 text-destructive' : 'bg-muted text-muted-foreground'}`}>
                        {mute.is_active ? 'Active' : 'Expired'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!isLoading && filtered.length === 0 && <p className="text-center py-16 text-muted-foreground">No muted players found.</p>}
      </div>
    </Layout>
  );
};

export default Mutes;
