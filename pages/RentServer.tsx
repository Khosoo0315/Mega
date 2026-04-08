import { useState } from 'react';
import Layout from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { rentalService } from '@/services/api';
import { toast } from 'sonner';
import { Server as ServerIcon, Clock, DollarSign, LogIn } from 'lucide-react';

const plans = [
  { id: '1', name: '5v5 Competitive', slots: 10, prices: { '24h': 3, '72h': 7, '7d': 15, '30d': 40 } },
  { id: '2', name: '10v10 Casual', slots: 20, prices: { '24h': 5, '72h': 12, '7d': 25, '30d': 70 } },
  { id: '3', name: 'Custom Server', slots: 32, prices: { '24h': 8, '72h': 18, '7d': 35, '30d': 100 } },
];

const durationHours: Record<string, number> = { '24h': 24, '72h': 72, '7d': 168, '30d': 720 };
const durations = ['24h', '72h', '7d', '30d'] as const;

const RentServer = () => {
  const [selectedPlan, setSelectedPlan] = useState(plans[0].id);
  const [selectedDuration, setSelectedDuration] = useState<string>('24h');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const plan = plans.find(p => p.id === selectedPlan)!;
  const price = plan.prices[selectedDuration as keyof typeof plan.prices];

  const handleRent = async () => {
    if (!user) {
      toast.error('Please sign in to rent a server');
      return;
    }
    setLoading(true);
    try {
      await rentalService.createRental(plan.name, durationHours[selectedDuration], price);
      toast.success(`Server "${plan.name}" rented for ${selectedDuration}!`, { description: `$${price} charged.` });
    } catch (err: any) {
      toast.error(err.message || 'Failed to create rental');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <h1 className="font-display font-bold text-3xl mb-2"><span className="text-gradient">Rent</span> a Server</h1>
        <p className="text-muted-foreground mb-8">Get your own private CS2 server instantly.</p>

        <div className="space-y-3 mb-8">
          {plans.map(p => (
            <button key={p.id} onClick={() => setSelectedPlan(p.id)}
              className={`w-full card-glossy p-4 flex items-center gap-4 text-left transition-all ${selectedPlan === p.id ? 'border-primary glow-primary-sm' : 'hover:border-border'}`}>
              <ServerIcon className={`h-5 w-5 ${selectedPlan === p.id ? 'text-primary' : 'text-muted-foreground'}`} />
              <div className="flex-1">
                <h3 className="font-display font-semibold text-foreground">{p.name}</h3>
                <p className="text-xs text-muted-foreground">{p.slots} slots</p>
              </div>
            </button>
          ))}
        </div>

        <h3 className="font-display font-semibold mb-3 text-foreground flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> Duration</h3>
        <div className="grid grid-cols-4 gap-2 mb-8">
          {durations.map(d => (
            <button key={d} onClick={() => setSelectedDuration(d)}
              className={`py-2.5 rounded-lg text-sm font-medium transition-all ${selectedDuration === d ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}>
              {d}
            </button>
          ))}
        </div>

        <div className="card-glossy p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-muted-foreground">Server</span>
            <span className="font-semibold text-foreground">{plan.name}</span>
          </div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-muted-foreground">Duration</span>
            <span className="font-semibold text-foreground">{selectedDuration}</span>
          </div>
          <div className="border-t border-border pt-4 flex items-center justify-between">
            <span className="text-muted-foreground flex items-center gap-1"><DollarSign className="h-4 w-4" /> Total</span>
            <span className="font-display font-bold text-2xl text-gradient">${price}</span>
          </div>
        </div>

        {!user ? (
          <div className="text-center py-4">
            <p className="text-muted-foreground flex items-center justify-center gap-2"><LogIn className="h-4 w-4" /> Sign in to rent a server</p>
          </div>
        ) : (
          <button onClick={handleRent} disabled={loading}
            className="w-full gradient-primary text-primary-foreground py-3 rounded-xl font-semibold text-lg hover:opacity-90 transition-opacity disabled:opacity-50">
            {loading ? 'Processing...' : 'Rent Now'}
          </button>
        )}
      </div>
    </Layout>
  );
};

export default RentServer;
