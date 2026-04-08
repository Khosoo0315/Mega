import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Layout from '@/components/Layout';
import { productsService } from '@/services/billingService';
import { SEED_PRODUCTS, PRODUCT_TYPE_LABELS, PRODUCT_TYPE_ICONS } from '@/data/seedProducts';
import type { BillingProduct, ProductType } from '@/types/billing';
import { Crown, Server, Trophy, Coins, Sparkles, Check, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import AuthModal from '@/components/AuthModal';

const TYPE_ORDER: ProductType[] = ['vip', 'server_rental', 'tournament', 'topup', 'premium_unlock'];
const TYPE_ICONS: Record<string, any> = { vip: Crown, server_rental: Server, tournament: Trophy, topup: Coins, premium_unlock: Sparkles };

const Pricing = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [activeType, setActiveType] = useState<ProductType>('vip');

  const { data: dbProducts = [], isLoading } = useQuery({
    queryKey: ['billing-products'],
    queryFn: productsService.list,
  });

  // Merge DB products with seed fallback
  const products = dbProducts.length > 0
    ? dbProducts
    : SEED_PRODUCTS.map((p, i) => ({ ...p, id: `seed-${i}`, is_active: true, metadata: {}, created_at: '', updated_at: '' } as unknown as BillingProduct));

  const grouped = TYPE_ORDER.reduce((acc, type) => {
    acc[type] = products.filter(p => p.type === type);
    return acc;
  }, {} as Record<ProductType, BillingProduct[]>);

  const handleBuy = (product: BillingProduct) => {
    if (!user) { setAuthOpen(true); return; }
    navigate(`/checkout/${product.id}`, { state: { product } });
  };

  const seedProduct = (p: BillingProduct) => SEED_PRODUCTS.find(s => s.code === p.code);

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-10">
          <h1 className="font-display font-bold text-4xl mb-3"><span className="text-gradient">Premium</span> Store</h1>
          <p className="text-muted-foreground max-w-xl mx-auto">Upgrade your MGA experience with VIP access, private servers, tournament entries, and more.</p>
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {TYPE_ORDER.map(type => {
            const Icon = TYPE_ICONS[type];
            return (
              <button key={type} onClick={() => setActiveType(type)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${activeType === type ? 'gradient-primary text-primary-foreground shadow-lg' : 'bg-muted text-muted-foreground hover:text-foreground'}`}>
                <Icon className="h-4 w-4" /> {PRODUCT_TYPE_LABELS[type]}
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 max-w-6xl mx-auto">
            {(grouped[activeType] || []).map(product => {
              const seed = seedProduct(product);
              const benefits = seed?.benefits || [];
              const isPopular = seed?.popular;
              return (
                <div key={product.id} className={`card-glossy p-6 flex flex-col relative ${isPopular ? 'ring-2 ring-primary/50' : ''}`}>
                  {isPopular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 gradient-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                      POPULAR
                    </span>
                  )}
                  <div className="text-2xl mb-2">{PRODUCT_TYPE_ICONS[product.type]}</div>
                  <h3 className="font-display font-bold text-lg text-foreground mb-1">{product.name}</h3>
                  <p className="text-xs text-muted-foreground mb-4 flex-1">{product.description}</p>
                  {product.duration_value && (
                    <p className="text-xs text-secondary mb-2">⏱ {product.duration_value} {product.duration_unit}</p>
                  )}
                  {benefits.length > 0 && (
                    <ul className="space-y-1 mb-4">
                      {benefits.map((b, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Check className="h-3 w-3 text-success shrink-0" /> {b}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto pt-4 border-t border-border">
                    <p className="font-display font-bold text-2xl text-foreground mb-3">
                      {product.price.toLocaleString()}₮
                    </p>
                    <button onClick={() => handleBuy(product)}
                      className="w-full gradient-primary text-primary-foreground py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
                      Buy Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </Layout>
  );
};

export default Pricing;
