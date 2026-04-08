import { useQuery } from '@tanstack/react-query';
import Layout from '@/components/Layout';
import { playerService } from '@/services/api';
import { Shield, Search, Loader2 } from 'lucide-react';
import { useState } from 'react';

const Bans = () => {
  const [search, setSearch] = useState('');
  const { data: bans = [], isLoading } = useQuery({
    queryKey: ['bans'],
    queryFn: playerService.getBans,
  });

  const filtered = bans.filter(b =>
    b.player_name.toLowerCase().includes(search.toLowerCase()) || b.steam_id.includes(search)
  );

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="font-display font-bold text-3xl mb-6 flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" /> <span className="text-gradient">Ban</span> List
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
                  <th className="py-3 px-4 font-medium hidden md:table-cell">Admin</th>
                  <th className="py-3 px-4 font-medium">Duration</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(ban => (
                  <tr key={ban.id} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-4 font-medium text-foreground">{ban.player_name}</td>
                    <td className="py-3 px-4 text-muted-foreground hidden sm:table-cell font-mono text-xs">{ban.steam_id}</td>
                    <td className="py-3 px-4 text-muted-foreground">{ban.reason}</td>
                    <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">{ban.admin_name}</td>
                    <td className="py-3 px-4 text-muted-foreground">{ban.duration}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ban.is_active ? 'bg-destructive/20 text-destructive' : 'bg-muted text-muted-foreground'}`}>
                        {ban.is_active ? 'Active' : 'Expired'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!isLoading && filtered.length === 0 && <p className="text-center py-16 text-muted-foreground">No bans found.</p>}
      </div>
    </Layout>
  );
};

export default Bans;
