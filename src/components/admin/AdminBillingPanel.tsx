import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminPaymentsService, ordersService, paymentsService, productsService, promoService, refundService, webhookService } from '@/services/billingService';
import { PRODUCT_TYPE_LABELS } from '@/data/seedProducts';
import { Loader2, Plus, RefreshCw, Check, X, ShoppingBag, CreditCard, Package, Tag, RotateCcw, Webhook, DatabaseZap, BadgeDollarSign } from 'lucide-react';
import { toast } from 'sonner';


type AdminTab = 'orders' | 'payments' | 'products' | 'promos' | 'refunds' | 'webhooks';

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-warning/20 text-warning',
  paid: 'bg-success/20 text-success',
  success: 'bg-success/20 text-success',
  failed: 'bg-destructive/20 text-destructive',
  expired: 'bg-muted-foreground/20 text-muted-foreground',
  approved: 'bg-success/20 text-success',
  rejected: 'bg-destructive/20 text-destructive',
  active: 'bg-success/20 text-success',
};

const AdminBillingPanel = () => {
  const [tab, setTab] = useState<AdminTab>('orders');
  const queryClient = useQueryClient();
  const [showProductForm, setShowProductForm] = useState(false);
  const [productForm, setProductForm] = useState({ code: '', name: '', description: '', type: 'vip', price: 0, currency: 'MNT', duration_value: 0, duration_unit: 'days' });
  const [showPromoForm, setShowPromoForm] = useState(false);
  const [promoForm, setPromoForm] = useState({ code: '', discount_type: 'percentage', discount_value: 0, max_uses: 0 });

  const { data: orders = [], isLoading: ordersL } = useQuery({ queryKey: ['admin-orders'], queryFn: ordersService.allOrders, enabled: tab === 'orders' });
  const { data: payments = [], isLoading: paymentsL } = useQuery({ queryKey: ['admin-payments'], queryFn: paymentsService.allPayments, enabled: tab === 'payments' });
  const { data: products = [], isLoading: productsL } = useQuery({ queryKey: ['admin-products'], queryFn: productsService.listAll, enabled: tab === 'products' });
  const { data: promos = [], isLoading: promosL } = useQuery({ queryKey: ['admin-promos'], queryFn: promoService.listAll, enabled: tab === 'promos' });
  const { data: refunds = [], isLoading: refundsL } = useQuery({ queryKey: ['admin-refunds'], queryFn: refundService.listAll, enabled: tab === 'refunds' });
  const { data: webhooks = [], isLoading: webhooksL } = useQuery({ queryKey: ['admin-webhooks'], queryFn: webhookService.listAll, enabled: tab === 'webhooks' });

  const pendingOrders = useMemo(() => orders.filter((o) => o.status === 'pending'), [orders]);
  const paidOrders = useMemo(() => orders.filter((o) => o.status === 'paid'), [orders]);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
    queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    queryClient.invalidateQueries({ queryKey: ['admin-promos'] });
    queryClient.invalidateQueries({ queryKey: ['my-orders'] });
    queryClient.invalidateQueries({ queryKey: ['my-wallet'] });
    queryClient.invalidateQueries({ queryKey: ['my-entitlements'] });
  };

  const saveProduct = useMutation({
    mutationFn: () => productsService.upsert(productForm as any),
    onSuccess: () => { invalidateAll(); toast.success('Product saved'); setShowProductForm(false); },
    onError: (e: Error) => toast.error(e.message),
  });

  const seedProducts = useMutation({
    mutationFn: () => productsService.seedDefaults(),
    onSuccess: () => {
      invalidateAll();
      toast.success('Seed products synchronized');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggleProduct = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => productsService.toggleActive(id, active),
    onSuccess: () => invalidateAll(),
  });

  const savePromo = useMutation({
    mutationFn: () => promoService.upsert(promoForm as any),
    onSuccess: () => { invalidateAll(); toast.success('Promo saved'); setShowPromoForm(false); },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateRefund = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => refundService.updateStatus(id, status),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-refunds'] }); toast.success('Refund updated'); },
  });

  const markPaid = useMutation({
    mutationFn: ({ id, gateway }: { id: string; gateway?: string }) => adminPaymentsService.markOrderPaid(id, (gateway as any) || 'manual'),
    onSuccess: () => {
      invalidateAll();
      toast.success('Order marked as paid and entitlement applied');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const tabs = [
    { id: 'orders' as const, label: 'Orders', icon: ShoppingBag },
    { id: 'payments' as const, label: 'Payments', icon: CreditCard },
    { id: 'products' as const, label: 'Products', icon: Package },
    { id: 'promos' as const, label: 'Promo Codes', icon: Tag },
    { id: 'refunds' as const, label: 'Refunds', icon: RotateCcw },
    { id: 'webhooks' as const, label: 'Webhooks', icon: Webhook },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-glossy p-4"><p className="text-xs text-muted-foreground">Pending Orders</p><p className="font-display font-bold text-2xl text-foreground mt-2">{pendingOrders.length}</p></div>
        <div className="card-glossy p-4"><p className="text-xs text-muted-foreground">Paid Orders</p><p className="font-display font-bold text-2xl text-foreground mt-2">{paidOrders.length}</p></div>
        <div className="card-glossy p-4"><p className="text-xs text-muted-foreground">Payments</p><p className="font-display font-bold text-2xl text-foreground mt-2">{payments.length}</p></div>
        <div className="card-glossy p-4"><p className="text-xs text-muted-foreground">Products</p><p className="font-display font-bold text-2xl text-foreground mt-2">{products.length}</p></div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${tab === t.id ? 'bg-primary/20 text-primary' : 'bg-muted/50 text-muted-foreground hover:text-foreground'}`}>
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="card-glossy p-6">
          <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
            <h3 className="font-display font-semibold text-lg text-foreground">All Orders</h3>
            <button onClick={() => invalidateAll()} className="flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-lg text-xs font-medium hover:bg-border transition-colors">
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>
          {ordersL ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="text-left text-muted-foreground border-b border-border">
                  <th className="pb-2">Ref</th><th className="pb-2">Product</th><th className="pb-2">Amount</th><th className="pb-2">Method</th><th className="pb-2">Status</th><th className="pb-2">Actions</th>
                </tr></thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.id} className="border-b border-border/30">
                      <td className="py-2 font-mono">{o.reference_no?.slice(0, 16) || o.id.slice(0, 8)}</td>
                      <td className="py-2">{o.product?.name || o.metadata?.product_snapshot?.name || '—'}</td>
                      <td className="py-2 font-medium">{Number(o.total_amount || 0).toLocaleString()}₮</td>
                      <td className="py-2 capitalize">{o.payment_method || '—'}</td>
                      <td className="py-2"><span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${STATUS_BADGE[o.status] || ''}`}>{o.status}</span></td>
                      <td className="py-2">
                        <div className="flex flex-wrap gap-2">
                          {o.status === 'pending' && (
                            <button
                              onClick={() => markPaid.mutate({ id: o.id, gateway: (o.payment_method as string) || 'manual' })}
                              disabled={markPaid.isPending}
                              className="px-2 py-1 rounded bg-success/15 text-success hover:bg-success/25 text-[10px] font-medium flex items-center gap-1"
                            >
                              {markPaid.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <BadgeDollarSign className="h-3 w-3" />} Mark Paid
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No orders yet</p>}
            </div>
          )}
        </div>
      )}

      {tab === 'payments' && (
        <div className="card-glossy p-6">
          <h3 className="font-display font-semibold text-lg mb-4 text-foreground">All Payments</h3>
          {paymentsL ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="text-left text-muted-foreground border-b border-border">
                  <th className="pb-2">ID</th><th className="pb-2">Gateway</th><th className="pb-2">Invoice</th><th className="pb-2">Status</th><th className="pb-2">Date</th>
                </tr></thead>
                <tbody>
                  {payments.map(p => (
                    <tr key={p.id} className="border-b border-border/30">
                      <td className="py-2 font-mono">{p.id.slice(0, 8)}</td>
                      <td className="py-2">{p.gateway}</td>
                      <td className="py-2 font-mono">{p.gateway_invoice_id || '—'}</td>
                      <td className="py-2"><span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${STATUS_BADGE[p.status] || ''}`}>{p.status}</span></td>
                      <td className="py-2 text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {payments.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No payments yet</p>}
            </div>
          )}
        </div>
      )}

      {tab === 'products' && (
        <div className="card-glossy p-6">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <h3 className="font-display font-semibold text-lg text-foreground">Products</h3>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => seedProducts.mutate()} className="flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-lg text-xs font-medium hover:bg-border transition-colors">
                {seedProducts.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <DatabaseZap className="h-3.5 w-3.5" />} Seed MVP Products
              </button>
              <button onClick={() => { setProductForm({ code: '', name: '', description: '', type: 'vip', price: 0, currency: 'MNT', duration_value: 0, duration_unit: 'days' }); setShowProductForm(true); }}
                className="flex items-center gap-1.5 px-3 py-1.5 gradient-primary text-primary-foreground rounded-lg text-xs font-medium">
                <Plus className="h-3.5 w-3.5" /> Add Product
              </button>
            </div>
          </div>
          {showProductForm && (
            <div className="bg-muted p-4 rounded-lg mb-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input value={productForm.code} onChange={e => setProductForm(p => ({ ...p, code: e.target.value }))} placeholder="Code" className="bg-background/70 rounded-lg px-3 py-2 text-xs outline-none text-foreground" />
                <input value={productForm.name} onChange={e => setProductForm(p => ({ ...p, name: e.target.value }))} placeholder="Name" className="bg-background/70 rounded-lg px-3 py-2 text-xs outline-none text-foreground" />
                <select value={productForm.type} onChange={e => setProductForm(p => ({ ...p, type: e.target.value }))} className="bg-background/70 rounded-lg px-3 py-2 text-xs outline-none text-foreground">
                  {Object.entries(PRODUCT_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <input type="number" value={productForm.price} onChange={e => setProductForm(p => ({ ...p, price: +e.target.value }))} placeholder="Price" className="bg-background/70 rounded-lg px-3 py-2 text-xs outline-none text-foreground" />
              </div>
              <input value={productForm.description} onChange={e => setProductForm(p => ({ ...p, description: e.target.value }))} placeholder="Description" className="w-full bg-background/70 rounded-lg px-3 py-2 text-xs outline-none text-foreground" />
              <div className="flex gap-2">
                <button onClick={() => saveProduct.mutate()} className="px-4 py-1.5 gradient-primary text-primary-foreground rounded-lg text-xs font-medium">Save</button>
                <button onClick={() => setShowProductForm(false)} className="px-4 py-1.5 bg-background/70 text-foreground rounded-lg text-xs">Cancel</button>
              </div>
            </div>
          )}
          {productsL ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : (
            <div className="space-y-2">
              {products.map(p => (
                <div key={p.id} className="flex items-center justify-between p-3 bg-muted rounded-lg gap-3 flex-wrap">
                  <div>
                    <p className="text-sm font-medium text-foreground">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{PRODUCT_TYPE_LABELS[p.type] || p.type} · {Number(p.price).toLocaleString()}₮</p>
                  </div>
                  <button onClick={() => toggleProduct.mutate({ id: p.id, active: !p.is_active })}
                    className={`px-2 py-1 rounded text-[10px] font-medium ${p.is_active ? 'bg-success/20 text-success' : 'bg-muted-foreground/20 text-muted-foreground'}`}>
                    {p.is_active ? 'Active' : 'Inactive'}
                  </button>
                </div>
              ))}
              {products.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No products yet. Seed MVP products to start.</p>}
            </div>
          )}
        </div>
      )}

      {tab === 'promos' && (
        <div className="card-glossy p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-lg text-foreground">Promo Codes</h3>
            <button onClick={() => { setPromoForm({ code: '', discount_type: 'percentage', discount_value: 0, max_uses: 0 }); setShowPromoForm(true); }}
              className="flex items-center gap-1.5 px-3 py-1.5 gradient-primary text-primary-foreground rounded-lg text-xs font-medium">
              <Plus className="h-3.5 w-3.5" /> Add Promo
            </button>
          </div>
          {showPromoForm && (
            <div className="bg-muted p-4 rounded-lg mb-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input value={promoForm.code} onChange={e => setPromoForm(p => ({ ...p, code: e.target.value }))} placeholder="CODE" className="bg-background/70 rounded-lg px-3 py-2 text-xs outline-none text-foreground uppercase" />
                <select value={promoForm.discount_type} onChange={e => setPromoForm(p => ({ ...p, discount_type: e.target.value }))} className="bg-background/70 rounded-lg px-3 py-2 text-xs outline-none text-foreground">
                  <option value="percentage">Percentage (%)</option><option value="fixed">Fixed (₮)</option>
                </select>
                <input type="number" value={promoForm.discount_value} onChange={e => setPromoForm(p => ({ ...p, discount_value: +e.target.value }))} placeholder="Value" className="bg-background/70 rounded-lg px-3 py-2 text-xs outline-none text-foreground" />
                <input type="number" value={promoForm.max_uses} onChange={e => setPromoForm(p => ({ ...p, max_uses: +e.target.value }))} placeholder="Max uses (0=unlimited)" className="bg-background/70 rounded-lg px-3 py-2 text-xs outline-none text-foreground" />
              </div>
              <div className="flex gap-2">
                <button onClick={() => savePromo.mutate()} className="px-4 py-1.5 gradient-primary text-primary-foreground rounded-lg text-xs font-medium">Save</button>
                <button onClick={() => setShowPromoForm(false)} className="px-4 py-1.5 bg-background/70 text-foreground rounded-lg text-xs">Cancel</button>
              </div>
            </div>
          )}
          {promosL ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : (
            <div className="space-y-2">
              {promos.map(p => (
                <div key={p.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-foreground font-mono">{p.code}</p>
                    <p className="text-xs text-muted-foreground">{p.discount_type === 'percentage' ? `${p.discount_value}%` : `${Number(p.discount_value).toLocaleString()}₮`} off · Used: {p.used_count}/{p.max_uses || '∞'}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${p.is_active ? 'bg-success/20 text-success' : 'bg-muted-foreground/20 text-muted-foreground'}`}>
                    {p.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
              {promos.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No promo codes yet</p>}
            </div>
          )}
        </div>
      )}

      {tab === 'refunds' && (
        <div className="card-glossy p-6">
          <h3 className="font-display font-semibold text-lg mb-4 text-foreground">Refund Requests</h3>
          {refundsL ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : refunds.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No refund requests</p>
          ) : (
            <div className="space-y-2">
              {refunds.map(r => (
                <div key={r.id} className="flex items-center justify-between p-3 bg-muted rounded-lg flex-wrap gap-2">
                  <div>
                    <p className="text-sm text-foreground">{r.reason}</p>
                    <p className="text-xs text-muted-foreground">Order: {r.order_id?.slice(0, 8)} · {new Date(r.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${STATUS_BADGE[r.status] || ''}`}>{r.status}</span>
                    {r.status === 'pending' && (
                      <>
                        <button onClick={() => updateRefund.mutate({ id: r.id, status: 'approved' })} className="p-1 rounded bg-success/20 text-success hover:bg-success/30"><Check className="h-3.5 w-3.5" /></button>
                        <button onClick={() => updateRefund.mutate({ id: r.id, status: 'rejected' })} className="p-1 rounded bg-destructive/20 text-destructive hover:bg-destructive/30"><X className="h-3.5 w-3.5" /></button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'webhooks' && (
        <div className="card-glossy p-6">
          <h3 className="font-display font-semibold text-lg mb-4 text-foreground">Webhook Logs</h3>
          {webhooksL ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : webhooks.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No webhook logs yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="text-left text-muted-foreground border-b border-border">
                  <th className="pb-2">Gateway</th><th className="pb-2">Event</th><th className="pb-2">Verification</th><th className="pb-2">Processing</th><th className="pb-2">Date</th>
                </tr></thead>
                <tbody>
                  {webhooks.map(w => (
                    <tr key={w.id} className="border-b border-border/30">
                      <td className="py-2">{w.gateway}</td>
                      <td className="py-2">{w.event_type || '—'}</td>
                      <td className="py-2">{w.verification_status || '—'}</td>
                      <td className="py-2">{w.processing_status || '—'}</td>
                      <td className="py-2 text-muted-foreground">{new Date(w.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminBillingPanel;
