import { supabase } from '@/integrations/supabase/client';
import type {
  BillingProduct, BillingOrder, BillingPayment,
  UserEntitlement, WalletAccount, WalletTransaction,
  PromoCode, RefundRequest, WebhookLog, PaymentMethod, PaymentSession,
} from '@/types/billing';

const isMissingRelationError = (error: any) =>
  typeof error?.message === 'string' && error.message.toLowerCase().includes('relation') && error.message.toLowerCase().includes('does not exist');

// ============ Products ============
export const productsService = {
  async list(): Promise<BillingProduct[]> {
    const { data, error } = await supabase
      .from('billing_products')
      .select('*')
      .eq('is_active', true)
      .order('type')
      .order('price');
    if (error) {
      if (isMissingRelationError(error)) return [];
      throw error;
    }
    return (data || []) as unknown as BillingProduct[];
  },
  async listAll(): Promise<BillingProduct[]> {
    const { data, error } = await supabase.from('billing_products').select('*').order('created_at', { ascending: false });
    if (error) {
      if (isMissingRelationError(error)) return [];
      throw error;
    }
    return (data || []) as unknown as BillingProduct[];
  },
  async getById(id: string): Promise<BillingProduct | null> {
    const { data, error } = await supabase.from('billing_products').select('*').eq('id', id).single();
    if (error) return null;
    return data as unknown as BillingProduct;
  },
  async upsert(product: Partial<BillingProduct> & { code: string; name: string; type: string; price: number }) {
    if (product.id) {
      const { error } = await supabase.from('billing_products').update(product as any).eq('id', product.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('billing_products').insert(product as any);
      if (error) throw error;
    }
  },
  async toggleActive(id: string, is_active: boolean) {
    const { error } = await supabase.from('billing_products').update({ is_active } as any).eq('id', id);
    if (error) throw error;
  },
  async seedDefaults() {
    const { data, error } = await (supabase as any).rpc('billing_seed_products');
    if (error) throw error;
    return data as number | null;
  },
};

// ============ Orders ============
export const ordersService = {
  async myOrders(): Promise<BillingOrder[]> {
    const { data, error } = await supabase
      .from('billing_orders')
      .select('*, product:billing_products(*)')
      .order('created_at', { ascending: false });
    if (error) {
      if (isMissingRelationError(error)) return [];
      throw error;
    }
    return (data || []) as unknown as BillingOrder[];
  },
  async allOrders(): Promise<BillingOrder[]> {
    const { data, error } = await supabase
      .from('billing_orders')
      .select('*, product:billing_products(*)')
      .order('created_at', { ascending: false });
    if (error) {
      if (isMissingRelationError(error)) return [];
      throw error;
    }
    return (data || []) as unknown as BillingOrder[];
  },
  async getById(id: string): Promise<BillingOrder | null> {
    const { data, error } = await supabase
      .from('billing_orders')
      .select('*, product:billing_products(*)')
      .eq('id', id)
      .single();
    if (error) return null;
    return data as unknown as BillingOrder;
  },
  async create(order: {
    user_id: string;
    product_id: string | null;
    quantity: number;
    amount: number;
    discount_amount: number;
    total_amount: number;
    currency: string;
    payment_method: PaymentMethod;
    promo_code?: string;
    metadata?: Record<string, any>;
  }): Promise<BillingOrder> {
    const reference_no = `MGA-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const { data, error } = await supabase
      .from('billing_orders')
      .insert({
        ...order,
        reference_no,
        expires_at: order.payment_method === 'balance' ? null : new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      } as any)
      .select()
      .single();
    if (error) throw error;
    return data as unknown as BillingOrder;
  },
  async updateStatus(id: string, status: string, paid_at?: string) {
    const update: any = { status };
    if (paid_at) update.paid_at = paid_at;
    const { error } = await supabase.from('billing_orders').update(update).eq('id', id);
    if (error) throw error;
  },
};

// ============ Payments ============
export const paymentsService = {
  async forOrder(orderId: string): Promise<BillingPayment[]> {
    const { data, error } = await supabase
      .from('billing_payments')
      .select('*')
      .eq('order_id', orderId)
      .order('created_at', { ascending: false });
    if (error) {
      if (isMissingRelationError(error)) return [];
      throw error;
    }
    return (data || []) as unknown as BillingPayment[];
  },
  async allPayments(): Promise<BillingPayment[]> {
    const { data, error } = await supabase
      .from('billing_payments')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      if (isMissingRelationError(error)) return [];
      throw error;
    }
    return (data || []) as unknown as BillingPayment[];
  },
};

// ============ Wallet ============
export const walletService = {
  async getBalance(userId: string): Promise<WalletAccount | null> {
    const { data, error } = await supabase.from('wallet_accounts').select('*').eq('user_id', userId).single();
    if (error) return null;
    return data as unknown as WalletAccount;
  },
  async ensureWallet(userId: string): Promise<WalletAccount> {
    const existing = await walletService.getBalance(userId);
    if (existing) return existing;
    const { data, error } = await supabase
      .from('wallet_accounts')
      .insert({ user_id: userId, balance: 0 } as any)
      .select()
      .single();
    if (error) throw error;
    return data as unknown as WalletAccount;
  },
  async getTransactions(userId: string): Promise<WalletTransaction[]> {
    const { data, error } = await supabase
      .from('wallet_transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) {
      if (isMissingRelationError(error)) return [];
      throw error;
    }
    return (data || []) as unknown as WalletTransaction[];
  },
};

// ============ Entitlements ============
export const entitlementsService = {
  async myEntitlements(userId: string): Promise<UserEntitlement[]> {
    const { data, error } = await supabase
      .from('user_entitlements')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) {
      if (isMissingRelationError(error)) return [];
      throw error;
    }
    return (data || []) as unknown as UserEntitlement[];
  },
};

// ============ Promo Codes ============
export const promoService = {
  async validate(code: string): Promise<PromoCode | null> {
    const { data, error } = await supabase
      .from('promo_codes')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('is_active', true)
      .single();
    if (error) return null;
    const promo = data as unknown as PromoCode;
    if (promo.expires_at && new Date(promo.expires_at) < new Date()) return null;
    if (promo.max_uses && promo.used_count >= promo.max_uses) return null;
    return promo;
  },
  async listAll(): Promise<PromoCode[]> {
    const { data, error } = await supabase.from('promo_codes').select('*').order('created_at', { ascending: false });
    if (error) {
      if (isMissingRelationError(error)) return [];
      throw error;
    }
    return (data || []) as unknown as PromoCode[];
  },
  async upsert(promo: Partial<PromoCode> & { code: string }) {
    const payload = { ...promo, code: promo.code.toUpperCase() };
    if (promo.id) {
      const { error } = await supabase.from('promo_codes').update(payload as any).eq('id', promo.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('promo_codes').insert(payload as any);
      if (error) throw error;
    }
  },
};

// ============ Refunds ============
export const refundService = {
  async listAll(): Promise<RefundRequest[]> {
    const { data, error } = await supabase.from('refund_requests').select('*').order('created_at', { ascending: false });
    if (error) {
      if (isMissingRelationError(error)) return [];
      throw error;
    }
    return (data || []) as unknown as RefundRequest[];
  },
  async create(req: { order_id: string; user_id: string; reason: string }) {
    const { error } = await supabase.from('refund_requests').insert(req as any);
    if (error) throw error;
  },
  async updateStatus(id: string, status: string, admin_note?: string) {
    const { error } = await supabase.from('refund_requests').update({ status, admin_note } as any).eq('id', id);
    if (error) throw error;
  },
};

// ============ Webhook Logs ============
export const webhookService = {
  async listAll(): Promise<WebhookLog[]> {
    const { data, error } = await supabase.from('webhook_logs').select('*').order('created_at', { ascending: false }).limit(100);
    if (error) {
      if (isMissingRelationError(error)) return [];
      throw error;
    }
    return (data || []) as unknown as WebhookLog[];
  },
};

// ============ Checkout / Payment Flow ============
export const checkoutService = {
  async startPayment(orderId: string, method: PaymentMethod): Promise<PaymentSession> {
    if (method === 'balance') {
      const { data, error } = await (supabase as any).rpc('billing_process_balance_payment', { p_order_id: orderId });
      if (error) throw error;
      return (data || {}) as PaymentSession;
    }

    const { data, error } = await (supabase as any).rpc('billing_create_payment_session', {
      p_order_id: orderId,
      p_gateway: method,
    });
    if (error) throw error;
    return (data || {}) as PaymentSession;
  },

  async getOrderBundle(orderId: string): Promise<{ order: BillingOrder | null; payments: BillingPayment[] }> {
    const [order, payments] = await Promise.all([
      ordersService.getById(orderId),
      paymentsService.forOrder(orderId),
    ]);
    return { order, payments };
  },
};

// ============ Admin Billing ============
export const adminPaymentsService = {
  async markOrderPaid(orderId: string, gateway: PaymentMethod | 'manual' = 'manual') {
    const { data, error } = await (supabase as any).rpc('billing_admin_mark_order_paid', {
      p_order_id: orderId,
      p_gateway: gateway,
    });
    if (error) throw error;
    return data as PaymentSession;
  },
};
