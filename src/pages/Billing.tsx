import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { ordersService, walletService, entitlementsService } from '@/services/billingService';
import { Loader2, Crown, Receipt, Wallet, Clock, ShoppingBag, ArrowRight } from 'lucide-react';

type Tab = 'overview' | 'orders' | 'wallet';

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-warning/20 text-warning',
  paid: 'bg-success/20 text-success',
  failed: 'bg-destructive/20 text-destructive',
  expired: 'bg-muted-foreground/20 text-muted-foreground',
  refunded: 'bg-secondary/20 text-secondary',
  active: 'bg-success/20 text-success',
};

const Billing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('overview');

  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: ordersService.myOrders,
    enabled: !!user,
  });

  const { data: wallet } = useQuery({
    queryKey: ['my-wallet', user?.id],
    queryFn: () => walletService.getBalance(user!.id),
    enabled: !!user,
  });

  const { data: entitlements = [] } = useQuery({
    queryKey: ['my-entitlements', user?.id],
    queryFn: () => entitlementsService.myEntitlements(user!.id),
    enabled: !!user,
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['my-transactions', user?.id],
    queryFn: () => walletService.getTransactions(user!.id),
    enabled: !!user && tab === 'wallet',
  });

  if (!user) return <Layout><div className="container mx-auto px-4 py-16 text-center text-muted-foreground">Please sign in to view billing.</div></Layout>;

  const activeEntitlements = entitlements.filter(e => e.status === 'active');
  const paidOrders = orders.filter(o => o.status === 'paid');

  const tabs = [
    { id: 'overview' as const, label: 'Overview', icon: Crown },
    { id: 'orders' as const, label: 'Orders', icon: ShoppingBag },
    { id: 'wallet' as const, label: 'Wallet', icon: Wallet },
  ];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="font-display font-bold text-3xl mb-6"><span className="text-gradient">My</span> Billing</h1>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${tab === t.id ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="space-y-6">
            {/* Summary cards */}
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="card-glossy p-5">
                <Wallet className="h-5 w-5 text-secondary mb-2" />
                <p className="font-display font-bold text-2xl text-foreground">{(wallet?.balance || 0).toLocaleString()}₮</p>
                <p className="text-xs text-muted-foreground">Wallet Balance</p>
                <button onClick={() => navigate('/topup')} className="mt-3 text-xs text-primary hover:underline flex items-center gap-1">Top Up <ArrowRight className="h-3 w-3" /></button>
              </div>
              <div className="card-glossy p-5">
                <Crown className="h-5 w-5 text-primary mb-2" />
                <p className="font-display font-bold text-2xl text-foreground">{activeEntitlements.length}</p>
                <p className="text-xs text-muted-foreground">Active Plans</p>
              </div>
              <div className="card-glossy p-5">
                <Receipt className="h-5 w-5 text-muted-foreground mb-2" />
                <p className="font-display font-bold text-2xl text-foreground">{paidOrders.length}</p>
                <p className="text-xs text-muted-foreground">Total Purchases</p>
              </div>
            </div>

            {/* Active entitlements */}
            <div className="card-glossy p-6">
              <h2 className="font-display font-semibold text-lg mb-4 text-foreground">Active Plans & Entitlements</h2>
              {activeEntitlements.length === 0 ? (
                <p className="text-sm text-muted-foreground">No active plans. <button onClick={() => navigate('/pricing')} className="text-primary hover:underline">Browse store</button></p>
              ) : (
                <div className="space-y-3">
                  {activeEntitlements.map(e => (
                    <div key={e.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-foreground capitalize">{e.entitlement_type.replace(/_/g, ' ')}</p>
                        {e.ends_at && <p className="text-xs text-muted-foreground">Expires: {new Date(e.ends_at).toLocaleDateString()}</p>}
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_BADGE[e.status] || ''}`}>{e.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent orders */}
            <div className="card-glossy p-6">
              <h2 className="font-display font-semibold text-lg mb-4 text-foreground">Recent Orders</h2>
              {ordersLoading ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : orders.length === 0 ? (
                <p className="text-sm text-muted-foreground">No orders yet.</p>
              ) : (
                <div className="space-y-2">
                  {orders.slice(0, 5).map(o => (
                    <div key={o.id} onClick={() => navigate(`/billing/status/${o.id}`)}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg cursor-pointer hover:bg-border transition-colors">
                      <div>
                        <p className="text-sm font-medium text-foreground">{o.product?.name || o.metadata?.product_snapshot?.name || o.reference_no}</p>
                        <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-foreground">{o.total_amount?.toLocaleString()}₮</p>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_BADGE[o.status] || ''}`}>{o.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="card-glossy p-6">
            <h2 className="font-display font-semibold text-lg mb-4 text-foreground">All Orders</h2>
            {ordersLoading ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders yet. <button onClick={() => navigate('/pricing')} className="text-primary hover:underline">Browse store</button></p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-muted-foreground border-b border-border">
                    <th className="pb-2 font-medium">Reference</th><th className="pb-2 font-medium">Product</th><th className="pb-2 font-medium">Amount</th><th className="pb-2 font-medium">Status</th><th className="pb-2 font-medium">Date</th>
                  </tr></thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o.id} onClick={() => navigate(`/billing/status/${o.id}`)} className="border-b border-border/50 hover:bg-muted/50 cursor-pointer">
                        <td className="py-3 font-mono text-xs">{o.reference_no?.slice(0, 16) || o.id.slice(0, 8)}</td>
                        <td className="py-3">{o.product?.name || o.metadata?.product_snapshot?.name || '—'}</td>
                        <td className="py-3 font-medium">{o.total_amount?.toLocaleString()}₮</td>
                        <td className="py-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_BADGE[o.status] || ''}`}>{o.status}</span></td>
                        <td className="py-3 text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'wallet' && (
          <div className="space-y-6">
            <div className="card-glossy p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Current Balance</p>
                <p className="font-display font-bold text-3xl text-foreground">{(wallet?.balance || 0).toLocaleString()}₮</p>
              </div>
              <button onClick={() => navigate('/topup')} className="gradient-primary text-primary-foreground px-5 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
                Top Up
              </button>
            </div>
            <div className="card-glossy p-6">
              <h2 className="font-display font-semibold text-lg mb-4 text-foreground">Transaction History</h2>
              {transactions.length === 0 ? (
                <p className="text-sm text-muted-foreground">No transactions yet.</p>
              ) : (
                <div className="space-y-2">
                  {transactions.map(t => (
                    <div key={t.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-foreground capitalize">{t.type.replace(/_/g, ' ')}</p>
                        <p className="text-xs text-muted-foreground">{t.note || new Date(t.created_at).toLocaleDateString()}</p>
                      </div>
                      <p className={`text-sm font-medium ${t.amount >= 0 ? 'text-success' : 'text-destructive'}`}>
                        {t.amount >= 0 ? '+' : ''}{t.amount.toLocaleString()}₮
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Billing;
