import { useMemo, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Layout from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { checkoutService, ordersService, productsService, promoService, walletService } from '@/services/billingService';
import { supabase } from '@/integrations/supabase/client';
import { SEED_PRODUCTS } from '@/data/seedProducts';
import type { BillingProduct, PaymentMethod } from '@/types/billing';
import { Loader2, CreditCard, Wallet, QrCode, Building2, ArrowLeft, ShieldCheck, TicketPercent, AlertTriangle, Smartphone } from 'lucide-react';
import { toast } from 'sonner';

const ALL_METHODS: { id: PaymentMethod; gateway: string; label: string; icon: any; desc: string }[] = [
  { id: 'qpay', gateway: 'qpay', label: 'QPay', icon: QrCode, desc: 'QR кодоор банкны аппаар төлөх' },
  { id: 'balance', gateway: 'wallet', label: 'Wallet Balance', icon: Wallet, desc: 'MGA цэнэглэсэн балансаас суутгах' },
  { id: 'bank_card', gateway: 'socialpay', label: 'SocialPay', icon: Smartphone, desc: 'Голомт банкны SocialPay-ээр төлөх' },
  { id: 'manual', gateway: 'bank_transfer', label: 'Банк шилжүүлэг', icon: Building2, desc: 'Дансруу шилжүүлж, админ баталгаажуулна' },
];

const Checkout = () => {
  const { productId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [method, setMethod] = useState<PaymentMethod>(((location.state as any)?.preferredMethod as PaymentMethod) || 'qpay');
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [promoApplied, setPromoApplied] = useState(false);

  const passedProduct = (location.state as any)?.product as Partial<BillingProduct> | undefined;

  const { data: enabledGateways = [] } = useQuery({
    queryKey: ['enabled-gateways'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payment_settings' as any)
        .select('gateway, is_enabled')
        .eq('is_enabled', true);
      if (error) throw error;
      return ((data || []) as any[]).map((d: any) => d.gateway as string);
    },
    staleTime: 60_000,
  });

  const METHODS = useMemo(() => ALL_METHODS.filter(m => enabledGateways.includes(m.gateway)), [enabledGateways]);

  const { data: wallet } = useQuery({
    queryKey: ['checkout-wallet', user?.id],
    queryFn: () => walletService.ensureWallet(user!.id),
    enabled: !!user,
    staleTime: 30_000,
  });

  const { data: product, isLoading } = useQuery({
    queryKey: ['billing-product', productId, passedProduct?.id, passedProduct?.name],
    queryFn: async () => {
      if (passedProduct?.name) {
        return {
          id: passedProduct.id || null,
          code: passedProduct.code || 'custom-product',
          name: passedProduct.name,
          description: passedProduct.description || null,
          type: (passedProduct.type || 'topup') as BillingProduct['type'],
          price: Number(passedProduct.price || 0),
          currency: passedProduct.currency || 'MNT',
          duration_value: passedProduct.duration_value ?? null,
          duration_unit: passedProduct.duration_unit ?? null,
          metadata: passedProduct.metadata || {},
          is_active: true,
          created_at: '',
          updated_at: '',
        } as BillingProduct;
      }
      if (!productId) return null;
      const db = await productsService.getById(productId);
      if (db) return db;
      const idx = Number(productId.replace('seed-', ''));
      const seed = Number.isFinite(idx) ? SEED_PRODUCTS[idx] : null;
      return seed
        ? ({ ...seed, id: `seed-${idx}`, metadata: {}, is_active: true, created_at: '', updated_at: '' } as unknown as BillingProduct)
        : null;
    },
    enabled: !!productId || !!passedProduct,
  });

  const applyPromo = async () => {
    if (!promoCode.trim() || !product) return;
    const promo = await promoService.validate(promoCode);
    if (!promo) {
      toast.error('Promo code буруу эсвэл хугацаа нь дууссан байна.');
      return;
    }
    const rawDiscount = promo.discount_type === 'percentage'
      ? Number(product.price) * (Number(promo.discount_value) / 100)
      : Number(promo.discount_value);
    const safeDiscount = Math.min(Number(product.price), Math.max(0, rawDiscount));
    setDiscount(safeDiscount);
    setPromoApplied(true);
    toast.success(`Promo хэрэглэгдлээ: -${safeDiscount.toLocaleString()}₮`);
  };

  const total = useMemo(() => {
    if (!product) return 0;
    return Math.max(0, Number(product.price) - Number(discount));
  }, [product, discount]);

  const createAndPay = useMutation({
    mutationFn: async () => {
      if (!user || !product) throw new Error('Мэдээлэл дутуу байна.');
      if (method === 'balance' && product.type === 'topup') {
        throw new Error('Wallet balance ашиглан top-up хийх боломжгүй. QPay эсвэл Bank Card сонгоно уу.');
      }

      const order = await ordersService.create({
        user_id: user.id,
        product_id: product.id && !String(product.id).startsWith('seed-') ? product.id : null,
        quantity: 1,
        amount: Number(product.price),
        discount_amount: Number(discount),
        total_amount: Number(total),
        currency: product.currency || 'MNT',
        payment_method: method,
        promo_code: promoApplied ? promoCode.trim().toUpperCase() : undefined,
        metadata: {
          product_snapshot: {
            code: product.code,
            name: product.name,
            type: product.type,
            description: product.description,
            duration_value: product.duration_value,
            duration_unit: product.duration_unit,
          },
          product_metadata: product.metadata || {},
        },
      });

      const session = await checkoutService.startPayment(order.id, method);
      return { order, session };
    },
    onSuccess: ({ order, session }) => {
      queryClient.invalidateQueries({ queryKey: ['my-orders'] });
      queryClient.invalidateQueries({ queryKey: ['my-wallet'] });
      queryClient.invalidateQueries({ queryKey: ['my-entitlements'] });
      const paidNow = ['paid', 'success'].includes(String(session?.status || '').toLowerCase());
      toast.success(paidNow ? 'Төлбөр амжилттай!' : 'Захиалга үүсэж, төлбөрийн session бэлэн боллоо.');
      navigate(`/billing/status/${order.id}`);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!user) {
    return <Layout><div className="container mx-auto px-4 py-16 text-center text-muted-foreground">Please sign in to checkout.</div></Layout>;
  }
  if (isLoading) {
    return <Layout><div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></Layout>;
  }
  if (!product) {
    return <Layout><div className="container mx-auto px-4 py-16 text-center text-muted-foreground">Product not found.</div></Layout>;
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <h1 className="font-display font-bold text-2xl mb-6"><span className="text-gradient">Checkout</span></h1>

        <div className="card-glossy p-6 mb-6">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display font-semibold text-lg text-foreground">{product.name}</h2>
              <p className="text-sm text-muted-foreground mt-1">{product.description}</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase">{product.type.replace('_', ' ')}</span>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Base price</span><span className="text-foreground font-medium">{Number(product.price).toLocaleString()}₮</span></div>
            {promoApplied && (
              <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span className="text-success font-medium">-{Number(discount).toLocaleString()}₮</span></div>
            )}
            <div className="flex justify-between border-t border-border pt-2 text-base font-semibold"><span>Total</span><span>{Number(total).toLocaleString()}₮</span></div>
          </div>
          {product.duration_value && (
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Duration: {product.duration_value} {product.duration_unit}
            </div>
          )}
        </div>

        <div className="card-glossy p-6 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <TicketPercent className="h-4 w-4 text-secondary" />
            <h3 className="font-semibold text-foreground">Promo Code</h3>
          </div>
          <div className="flex gap-2">
            <input
              value={promoCode}
              onChange={(e) => { setPromoCode(e.target.value); setPromoApplied(false); setDiscount(0); }}
              placeholder="Enter promo code"
              className="flex-1 bg-muted rounded-lg px-4 py-2.5 text-sm outline-none text-foreground placeholder:text-muted-foreground"
            />
            <button onClick={applyPromo} disabled={!promoCode.trim()} className="px-4 py-2.5 bg-muted text-foreground rounded-lg text-sm font-medium hover:bg-border disabled:opacity-50">
              Apply
            </button>
          </div>
        </div>

        <div className="card-glossy p-6 mb-6">
          <h3 className="font-semibold text-foreground mb-4">Payment Method</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {METHODS.map((item) => (
              <button key={item.id} onClick={() => setMethod(item.id)} className={`text-left rounded-xl border p-4 transition-all ${method === item.id ? 'border-primary bg-primary/10' : 'border-border bg-muted hover:border-primary/30'}`}>
                <div className="flex items-center gap-3 mb-2">
                  <item.icon className={`h-5 w-5 ${method === item.id ? 'text-primary' : 'text-muted-foreground'}`} />
                  <span className="font-medium text-foreground">{item.label}</span>
                </div>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-lg border border-border bg-background/30 p-4 text-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-muted-foreground">Wallet balance</span>
              <span className="font-semibold text-foreground">{Number(wallet?.balance || 0).toLocaleString()}₮</span>
            </div>
            {method === 'balance' && Number(wallet?.balance || 0) < Number(total) && (
              <div className="flex items-center gap-2 text-warning text-xs mt-2">
                <AlertTriangle className="h-3.5 w-3.5" />
                Wallet balance хүрэлцэхгүй байна. Top Up хийгээд дахин оролдоно уу.
              </div>
            )}
          </div>
        </div>

        <button
          onClick={() => createAndPay.mutate()}
          disabled={createAndPay.isPending || (method === 'balance' && Number(wallet?.balance || 0) < Number(total))}
          className="w-full gradient-primary text-primary-foreground py-3 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {createAndPay.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          {method === 'balance' ? 'Pay Now' : 'Create Payment Session'}
        </button>
      </div>
    </Layout>
  );
};

export default Checkout;
