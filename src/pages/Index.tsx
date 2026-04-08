import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import StatsCards from '@/components/StatsCards';
import ServerCard from '@/components/ServerCard';
import HeroBanner from '@/components/HeroBanner';
import { serverService, playerService } from '@/services/api';
import { ExternalLink, MessageSquare, ShoppingBag, Trophy, Flame, Loader2, Shield, Crown, ChevronRight } from 'lucide-react';

const categoryLabels: Record<string, string> = {
  all: 'All Servers',
  casual: 'Casual Public',
  match5v5: 'Match 5x5',
  retake: 'Retake',
  special: 'Special / Rent',
  movement: 'Movement / Surf',
};
const categories = Object.keys(categoryLabels);

const tierColors: Record<string, string> = {
  gold: 'text-yellow-400',
  silver: 'text-gray-300',
  bronze: 'text-orange-400',
};

const Index = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const { data: servers = [], isLoading: serversLoading } = useQuery({
    queryKey: ['servers'],
    queryFn: serverService.getServers,
    refetchInterval: 30000,
  });

  const { data: stats } = useQuery({
    queryKey: ['stats'],
    queryFn: playerService.getStats,
  });

  const { data: leaders = [] } = useQuery({
    queryKey: ['leaders'],
    queryFn: playerService.getVipUsers,
  });

  const { data: recentBans = [] } = useQuery({
    queryKey: ['recentBans'],
    queryFn: playerService.getBans,
  });

  const filteredServers = activeCategory === 'all'
    ? servers
    : servers.filter(s => s.category === activeCategory);

  const topLeaders = leaders.slice(0, 5);
  const latestBans = recentBans.slice(0, 5);

  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-primary opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background" />
        <div className="container mx-auto px-4 py-12 relative z-10">
          <HeroBanner />

          <div className="text-center mb-12">
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl mb-4">
              <span className="text-gradient">MEGA GAMING</span>{' '}
              <span className="text-foreground">ARENA</span>
            </h1>
            <p className="text-muted-foreground tracking-[0.4em] text-sm uppercase mb-6">
              GAME . GATHER . GROW
            </p>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Join the ultimate Counter-Strike 2 community. Compete, practice, and have fun across our premium servers.
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-8">
              <a href="/servers" className="gradient-primary text-primary-foreground px-6 py-2.5 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2">
                <Flame className="h-4 w-4" /> Browse Servers
              </a>
              <a href="/rent" className="bg-muted text-foreground px-6 py-2.5 rounded-lg font-semibold hover:bg-border transition-colors">
                Rent a Server
              </a>
            </div>
          </div>

          {stats && <StatsCards stats={stats} />}
        </div>
      </section>

      {/* Community cards */}
      <section className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card-glossy-hover p-6 flex items-center gap-4">
            <div className="p-3 rounded-xl gradient-primary"><MessageSquare className="h-6 w-6 text-primary-foreground" /></div>
            <div>
              <h3 className="font-display font-semibold text-foreground">Follow Us</h3>
              <p className="text-xs text-muted-foreground">Discord & Social Media</p>
            </div>
            <ExternalLink className="h-4 w-4 text-muted-foreground ml-auto" />
          </div>
          <div className="card-glossy-hover p-6 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-secondary"><Trophy className="h-6 w-6 text-secondary-foreground" /></div>
            <div>
              <h3 className="font-display font-semibold text-foreground">Join With Us</h3>
              <p className="text-xs text-muted-foreground">Steam Group</p>
            </div>
            <ExternalLink className="h-4 w-4 text-muted-foreground ml-auto" />
          </div>
          <div className="card-glossy-hover p-6 flex items-center gap-4">
            <div className="p-3 rounded-xl gradient-primary"><ShoppingBag className="h-6 w-6 text-primary-foreground" /></div>
            <div>
              <h3 className="font-display font-semibold text-foreground">Buy VIP</h3>
              <p className="text-xs text-muted-foreground">Get premium perks</p>
            </div>
            <ExternalLink className="h-4 w-4 text-muted-foreground ml-auto" />
          </div>
        </div>
      </section>

      {/* Leaders & Ban List side by side */}
      <section className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Leaders */}
          <div className="card-glossy rounded-xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-xl flex items-center gap-2">
                <Crown className="h-5 w-5 text-yellow-400" />
                <span className="text-gradient">Top Leaders</span>
              </h2>
              <Link to="/vip" className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
                View All <ChevronRight className="h-3 w-3" />
              </Link>
            </div>

            {topLeaders.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No leaders yet.</p>
            ) : (
              <div className="space-y-2">
                {topLeaders.map((player, idx) => (
                  <div key={player.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/40 hover:bg-muted/70 transition-colors">
                    <span className={`font-display font-bold text-lg w-6 text-center ${idx === 0 ? 'text-yellow-400' : idx === 1 ? 'text-gray-300' : idx === 2 ? 'text-orange-400' : 'text-muted-foreground'}`}>
                      {idx + 1}
                    </span>
                    {player.avatar ? (
                      <img src={player.avatar} alt={player.player_name} className="h-8 w-8 rounded-full object-cover" />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                        {player.player_name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{player.player_name}</p>
                      <p className="text-xs text-muted-foreground">
                        <span className={tierColors[player.tier || 'bronze'] || 'text-muted-foreground'}>{(player.tier || 'bronze').toUpperCase()}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-primary">{player.kills ?? 0}</p>
                      <p className="text-[10px] text-muted-foreground">kills</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">{player.deaths ?? 0}</p>
                      <p className="text-[10px] text-muted-foreground">deaths</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ban List */}
          <div className="card-glossy rounded-xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-xl flex items-center gap-2">
                <Shield className="h-5 w-5 text-destructive" />
                <span className="text-gradient">Recent Bans</span>
              </h2>
              <Link to="/bans" className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
                View All <ChevronRight className="h-3 w-3" />
              </Link>
            </div>

            {latestBans.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No bans recorded.</p>
            ) : (
              <div className="space-y-2">
                {latestBans.map(ban => (
                  <div key={ban.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/40 hover:bg-muted/70 transition-colors">
                    {ban.avatar ? (
                      <img src={ban.avatar} alt={ban.player_name} className="h-8 w-8 rounded-full object-cover" />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-destructive/20 flex items-center justify-center text-xs font-bold text-destructive">
                        {ban.player_name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{ban.player_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{ban.reason}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${ban.is_active ? 'bg-destructive/20 text-destructive' : 'bg-muted text-muted-foreground'}`}>
                        {ban.is_active ? 'Active' : 'Expired'}
                      </span>
                      <p className="text-[10px] text-muted-foreground mt-1">{ban.duration}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Server list */}
      <section className="container mx-auto px-4 py-8">
        <h2 className="font-display font-bold text-2xl mb-6 text-foreground">
          <span className="text-gradient">Servers</span>
        </h2>

        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat
                  ? 'gradient-primary text-primary-foreground glow-primary-sm'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}>
              {categoryLabels[cat]}
            </button>
          ))}
        </div>

        {serversLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredServers.map(server => (
              <ServerCard key={server.id} server={{
                id: server.id, name: server.name, ip: server.ip, port: server.port,
                map: server.map || 'de_dust2', currentPlayers: server.current_players || 0,
                maxPlayers: server.max_players || 20,
                status: (server.status as 'online' | 'offline' | 'restarting') || 'offline',
                category: (server.category || 'casual') as any, tags: server.tags || [],
              }} />
            ))}
          </div>
        )}

        {!serversLoading && filteredServers.length === 0 && (
          <div className="text-center py-16 text-muted-foreground"><p>No servers found in this category.</p></div>
        )}
      </section>
    </Layout>
  );
};

export default Index;
