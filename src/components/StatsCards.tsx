import { StatsOverview } from '@/types';
import { Users, UserCheck, Shield, VolumeX, Crown, TrendingUp } from 'lucide-react';

interface StatsCardsProps {
  stats: StatsOverview;
}

const statConfig = [
  { key: 'totalPlayers' as const, label: 'Total Players', icon: Users },
  { key: 'playersWeek' as const, label: 'Players (7d)', icon: TrendingUp },
  { key: 'playersToday' as const, label: 'Players Today', icon: UserCheck },
  { key: 'vipPlayers' as const, label: 'VIP Players', icon: Crown },
  { key: 'totalBans' as const, label: 'Bans', icon: Shield },
  { key: 'totalMuted' as const, label: 'Muted', icon: VolumeX },
];

const StatsCards = ({ stats }: StatsCardsProps) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
    {statConfig.map(({ key, label, icon: Icon }) => (
      <div key={key} className="card-glossy-hover p-4 text-center">
        <Icon className="h-5 w-5 text-primary mx-auto mb-2" />
        <div className="font-display font-bold text-2xl text-foreground">
          {stats[key].toLocaleString()}
        </div>
        <div className="text-xs text-muted-foreground mt-1">{label}</div>
      </div>
    ))}
  </div>
);

export default StatsCards;
