import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { SEED_PRODUCTS } from '@/data/seedProducts';
import { Coins, ArrowLeft, QrCode, CreditCard, Wallet as WalletIcon } from 'lucide-react';
import type { BillingProduct, PaymentMethod } from '@/types/billing';

const TOPUP_OPTIONS = SEED_PRODUCTS.filter(p => p.type === 'topup');
const METHODS: { id: PaymentMethod; label: string; icon: any }[] = [
  { id: 'qpay', label: 'QPay', icon: QrCode },
  { id: 'bank_card', label: 'Bank Card', icon: CreditCard },
  { id: 'manual', label: 'Manual', icon: WalletIcon },
];

const TopUp = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(1);
  const [custom, setCustom] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('qpay');
  const [useCustom, setUseCustom] = useState(false);

  const amount = useMemo(() => (useCustom ? parseInt(custom || '0', 10) || 0 : TOPUP_OPTIONS[selected]?.price || 0), [useCustom, custom, selected]);
  const option = !useCustom ? TOPUP_OPTIONS[selected] : null;

  if (!user) return <Layout><div className="container mx-auto px-4 py-16 text-center text-muted-foreground">Please sign in to top up.</div></Layout>;

  const handleProceed = () => {
    if (amount <= 0) return;
    const derivedProduct: Partial<BillingProduct> = option
      ? ({
          ...option,
          id: `seed-${SEED_PRODUCTS.indexOf(option)}`,
          metadata: { bonus_amount: option.code === 'topup-10k' ? 500 : option.code === 'topup-25k' ? 2000 : option.code === 'topup-50k' ? 5000 : 0 },
        } as any)
      : ({
          id: null,
          code: `topup-custom-${amount}`,
          name: `Custom Top Up ${amount.toLocaleString()}₮`,
          description: `Custom balance top-up for ${amount.toLocaleString()}₮`,
          type: 'topup',
          price: amount,
          currency: 'MNT',
          metadata: { bonus_amount: 0, custom_topup: true },
        } as any);

    navigate(`/checkout/${derivedProduct.id || 'custom-topup'}`, {
      state: {
        product: derivedProduct,
        preferredMethod: method,
      },
    });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-lg">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <div className="text-center mb-8">
          <Coins className="h-10 w-10 text-secondary mx-auto mb-3" />
          <h1 className="font-display font-bold text-2xl"><span className="text-gradient">Top Up</span> Balance</h1>
          <p className="text-sm text-muted-foreground mt-1">Add money to your MGA wallet</p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {TOPUP_OPTIONS.map((opt, i) => (
            <button key={opt.code} onClick={() => { setSelected(i); setUseCustom(false); }}
              className={`card-glossy p-4 text-left transition-all ${!useCustom && selected === i ? 'ring-2 ring-primary' : 'hover:ring-1 hover:ring-border'}`}>
              <p className="font-display font-bold text-lg text-foreground">{opt.price.toLocaleString()}₮</p>
              {opt.benefits?.[0] && <p className="text-xs text-success mt-1">{opt.benefits[0]}</p>}
            </button>
          ))}
        </div>

        <div className="card-glossy p-4 mb-6">
          <label className="text-xs text-muted-foreground mb-2 block">Custom Amount</label>
          <input type="number" value={custom} onChange={e => { setCustom(e.target.value); setUseCustom(true); }}
            onFocus={() => setUseCustom(true)}
            placeholder="Enter amount in ₮" min={1000} step={1000}
            className="w-full bg-muted rounded-lg px-4 py-2.5 text-sm outline-none text-foreground placeholder:text-muted-foreground" />
        </div>

        <div className="flex gap-3 mb-6">
          {METHODS.map(m => (
            <button key={m.id} onClick={() => setMethod(m.id)}
              className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${method === m.id ? 'border-primary bg-primary/10' : 'border-border bg-muted'}`}>
              <m.icon className={`h-4 w-4 ${method === m.id ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className="text-sm font-medium text-foreground">{m.label}</span>
            </button>
          ))}
        </div>

        <button onClick={handleProceed} disabled={amount <= 0}
          className="w-full gradient-primary text-primary-foreground py-3 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50">
          Top Up {amount > 0 ? `${amount.toLocaleString()}₮` : ''}
        </button>
      </div>
    </Layout>
  );
};

export default TopUp;
