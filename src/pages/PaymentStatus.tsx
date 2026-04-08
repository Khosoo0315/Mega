import { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Layout from '@/components/Layout';
import { checkoutService } from '@/services/billingService';
import { Loader2, CheckCircle2, XCircle, Clock, AlertTriangle, RefreshCw, ArrowLeft, Receipt, QrCode, Wallet, CreditCard, Building2 } from 'lucide-react';

const STATUS_CONFIG: Record<string, { icon: any; color: string; label: string; desc: string }> = {
  pending: { icon: Clock, color: 'text-warning', label: 'Payment Pending', desc: 'Waiting for payment confirmation or admin approval.' },
  paid: { icon: CheckCircle2, color: 'text-success', label: 'Payment Successful', desc: 'Your purchase has been activated.' },
  success: { icon: CheckCircle2, color: 'text-success', label: 'Payment Successful', desc: 'Your purchase has been activated.' },
  failed: { icon: XCircle, color: 'text-destructive', label: 'Payment Failed', desc: 'Payment could not be completed.' },
  expired: { icon: AlertTriangle, color: 'text-muted-foreground', label: 'Payment Expired', desc: 'This payment session has expired.' },
  refunded: { icon: RefreshCw, color: 'text-secondary', label: 'Refunded', desc: 'This payment has been refunded.' },
  cancelled: { icon: XCircle, color: 'text-muted-foreground', label: 'Cancelled', desc: 'This order was cancelled.' },
};

const methodIcon = (method?: string | null) => {
  switch (method) {
    case 'qpay': return QrCode;
    case 'balance': return Wallet;
    case 'bank_card': return CreditCard;
    default: return Building2;
  }
};

const PaymentStatus = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['billing-order-bundle', orderId],
    queryFn: () => checkoutService.getOrderBundle(orderId!),
    enabled: !!orderId,
    refetchInterval: (query) => {
      const status = String((query.state.data as any)?.order?.status || '');
      return status === 'pending' ? 15000 : false;
    },
  });

  const order = data?.order;
  const latestPayment = data?.payments?.[0];
  const statusKey = String(order?.status || latestPayment?.status || 'pending').toLowerCase();
  const cfg = STATUS_CONFIG[statusKey] || STATUS_CONFIG.pending;
  const Icon = cfg.icon;
  const MethodIcon = methodIcon(order?.payment_method);

  const instructions = useMemo(() => {
    if (!latestPayment?.response_payload) return null;
    const payload = latestPayment.response_payload as Record<string, any>;
    return {
      invoice: payload.gateway_invoice_id || latestPayment.gateway_invoice_id,
      qrText: payload.qr_text || payload.reference,
      message: payload.instructions || null,
      expiresAt: payload.expires_at || order?.expires_at || null,
    };
  }, [latestPayment, order?.expires_at]);

  if (isLoading) return <Layout><div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></Layout>;
  if (!order) return <Layout><div className="container mx-auto px-4 py-16 text-center text-muted-foreground">Order not found.</div></Layout>;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="card-glossy p-8">
          <div className="text-center mb-8">
            <Icon className={`h-16 w-16 mx-auto mb-4 ${cfg.color}`} />
            <h1 className="font-display font-bold text-2xl mb-2 text-foreground">{cfg.label}</h1>
            <p className="text-sm text-muted-foreground">{cfg.desc}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="bg-muted rounded-lg p-4 text-sm space-y-2">
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Order Reference</span><span className="text-foreground font-mono text-xs">{order.reference_no || order.id.slice(0, 8)}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Amount</span><span className="text-foreground font-semibold">{Number(order.total_amount || 0).toLocaleString()}₮</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Status</span><span className="text-foreground capitalize">{order.status}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Date</span><span className="text-foreground">{new Date(order.created_at).toLocaleString()}</span></div>
            </div>
            <div className="bg-muted rounded-lg p-4 text-sm space-y-2">
              <div className="flex items-center gap-2 mb-2"><MethodIcon className="h-4 w-4 text-primary" /><span className="font-medium text-foreground capitalize">{String(order.payment_method || 'manual').replace('_', ' ')}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Payment Gateway</span><span className="text-foreground">{latestPayment?.gateway || 'Pending'}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Invoice</span><span className="text-foreground font-mono text-xs">{instructions?.invoice || latestPayment?.gateway_invoice_id || '—'}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Expires</span><span className="text-foreground">{instructions?.expiresAt ? new Date(instructions.expiresAt).toLocaleString() : '—'}</span></div>
            </div>
          </div>

          {statusKey === 'pending' && (
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 mb-6">
              <h2 className="font-display font-semibold text-lg text-foreground mb-3">Next steps</h2>
              <div className="space-y-3 text-sm text-muted-foreground">
                {order.payment_method === 'qpay' && (
                  <>
                    <p>QPay session created. Use the invoice/reference below in your payment flow or hand it to your payment gateway integration.</p>
                    {instructions?.qrText && <p className="font-mono text-xs break-all text-foreground">{instructions.qrText}</p>}
                  </>
                )}
                {order.payment_method === 'bank_card' && <p>Bank card checkout session is pending. Once your backend confirms the gateway callback, this page will update automatically.</p>}
                {order.payment_method === 'manual' && <p>Manual transfer request created. An admin can mark this order as paid from the Admin Billing panel after confirming the transfer.</p>}
                {order.payment_method === 'balance' && <p>Wallet payments are processed instantly. If this is still pending, refresh once more.</p>}
                {instructions?.message && <p>{instructions.message}</p>}
              </div>
            </div>
          )}

          {statusKey === 'paid' && (
            <div className="rounded-xl border border-success/20 bg-success/10 p-5 mb-6 text-sm text-success">
              Purchase activated successfully. You can now review it under My Billing.
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button onClick={() => refetch()} className="flex-1 min-w-[180px] flex items-center justify-center gap-2 py-2.5 bg-muted text-foreground rounded-lg text-sm hover:bg-border transition-colors">
              {isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh Status
            </button>
            <button onClick={() => navigate('/billing')} className="flex-1 min-w-[180px] flex items-center justify-center gap-2 py-2.5 gradient-primary text-primary-foreground rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
              <Receipt className="h-4 w-4" /> My Billing
            </button>
          </div>
        </div>

        <button onClick={() => navigate('/pricing')} className="mt-6 text-sm text-muted-foreground hover:text-foreground flex items-center gap-2 mx-auto">
          <ArrowLeft className="h-4 w-4" /> Back to Store
        </button>
      </div>
    </Layout>
  );
};

export default PaymentStatus;
