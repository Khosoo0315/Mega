import { useQuery } from '@tanstack/react-query';
import Layout from '@/components/Layout';
import { playerService } from '@/services/api';
import { Crown, Clock, Crosshair, Skull, Loader2 } from 'lucide-react';

const tierColors = {
  gold: 'from-yellow-500 to-amber-600',
  silver: 'from-gray-300 to-gray-500',
  bronze: 'from-orange-700 to-orange-900',
};

const VipPlayers = () => {
  const { data: vipUsers = [], isLoading } = useQuery({
    queryKey: ['vipUsers'],
    queryFn: playerService.getVipUsers,
  });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="font-display font-bold text-3xl mb-6 flex items-center gap-3">
          <Crown className="h-8 w-8 text-secondary" /> <span className="text-gradient">VIP</span> Players
        </h1>

        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : vipUsers.length === 0 ? (
          <p className="text-center py-16 text-muted-foreground">No VIP players yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {vipUsers.map(vip => (
              <div key={vip.id} className="card-glossy-hover p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`h-10 w-10 rounded-full bg-gradient-to-br ${tierColors[vip.tier as keyof typeof tierColors] || tierColors.bronze} flex items-center justify-center`}>
                    <Crown className="h-5 w-5 text-foreground" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-foreground">{vip.player_name}</h3>
                    <span className="text-xs capitalize text-muted-foreground">{vip.tier} VIP</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <Clock className="h-3.5 w-3.5 mx-auto text-muted-foreground mb-1" />
                    <p className="font-display font-bold text-foreground text-sm">{vip.total_playtime || 0}h</p>
                    <p className="text-[10px] text-muted-foreground">Playtime</p>
                  </div>
                  <div>
                    <Crosshair className="h-3.5 w-3.5 mx-auto text-success mb-1" />
                    <p className="font-display font-bold text-foreground text-sm">{((vip.kills || 0) / 1000).toFixed(1)}k</p>
                    <p className="text-[10px] text-muted-foreground">Kills</p>
                  </div>
                  <div>
                    <Skull className="h-3.5 w-3.5 mx-auto text-destructive mb-1" />
                    <p className="font-display font-bold text-foreground text-sm">{((vip.deaths || 0) / 1000).toFixed(1)}k</p>
                    <p className="text-[10px] text-muted-foreground">Deaths</p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-border text-xs text-muted-foreground flex justify-between">
                  <span>K/D: <span className="text-foreground font-medium">{vip.deaths ? ((vip.kills || 0) / vip.deaths).toFixed(2) : '0.00'}</span></span>
                  <span>Expires: {vip.expires_at ? new Date(vip.expires_at).toLocaleDateString() : 'N/A'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default VipPlayers;
