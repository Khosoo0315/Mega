import { Server } from '@/types';
import { Users, Star, Play, WifiOff, Copy } from 'lucide-react';
import { toast } from 'sonner';

interface ServerCardProps {
  server: Server;
}

const ServerCard = ({ server }: ServerCardProps) => {
  const isOnline = server.status === 'online';
  const isFull = server.currentPlayers >= server.maxPlayers;
  const fillPercent = (server.currentPlayers / server.maxPlayers) * 100;

  const handleJoin = () => {
    // Open steam connect link
    window.open(`steam://connect/${server.ip}:${server.port}/Xocoo0315`, '_blank');
  };

  const handleCopyConnect = () => {
    navigator.clipboard.writeText(`connect ${server.ip}:${server.port}; password Xocoo0315`);
    toast.success('Connect command copied!');
  };

  return (
    <div className="card-glossy-hover p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-sm truncate text-foreground">{server.name}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Map: {server.map}</p>
        </div>
        <button className="shrink-0 ml-2 text-muted-foreground hover:text-secondary transition-colors">
          <Star className={`h-4 w-4 ${server.isFavorite ? 'fill-secondary text-secondary' : ''}`} />
        </button>
      </div>

      {/* Server info */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="font-mono">{server.ip}:{server.port}</span>
        <button onClick={handleCopyConnect} className="hover:text-foreground transition-colors" title="Copy connect command">
          <Copy className="h-3 w-3" />
        </button>
      </div>

      {/* Player bar */}
      <div>
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="flex items-center gap-1 text-muted-foreground">
            <Users className="h-3 w-3" />
            {server.currentPlayers}/{server.maxPlayers}
          </span>
          <span className={`flex items-center gap-1 text-xs font-medium ${isOnline ? 'text-success' : 'text-destructive'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${isOnline ? 'bg-success' : 'bg-destructive'}`} />
            {server.status}
          </span>
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full gradient-primary transition-all duration-500"
            style={{ width: `${fillPercent}%` }}
          />
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1">
        {server.tags.slice(0, 3).map(tag => (
          <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
            {tag}
          </span>
        ))}
      </div>

      {/* Join */}
      <button
        onClick={handleJoin}
        disabled={!isOnline || isFull}
        className="mt-auto gradient-primary text-primary-foreground text-sm font-semibold py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40 flex items-center justify-center gap-2"
      >
        {!isOnline ? <><WifiOff className="h-3.5 w-3.5" /> Offline</> :
         isFull ? 'Server Full' :
         <><Play className="h-3.5 w-3.5" /> Join Server</>}
      </button>
    </div>
  );
};

export default ServerCard;
