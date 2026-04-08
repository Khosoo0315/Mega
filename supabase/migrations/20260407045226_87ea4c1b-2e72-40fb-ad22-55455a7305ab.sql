
-- Product types enum
CREATE TYPE public.product_type AS ENUM ('vip', 'server_rental', 'tournament', 'topup', 'premium_unlock');

-- Order status enum
CREATE TYPE public.order_status AS ENUM ('pending', 'paid', 'failed', 'expired', 'refunded', 'cancelled');

-- Payment status enum
CREATE TYPE public.payment_status AS ENUM ('pending', 'success', 'failed', 'expired');

-- Entitlement status enum
CREATE TYPE public.entitlement_status AS ENUM ('active', 'expired', 'revoked', 'pending');

-- Wallet transaction type enum
CREATE TYPE public.wallet_txn_type AS ENUM ('topup', 'purchase', 'refund', 'admin_adjust', 'bonus');

-- Refund status enum
CREATE TYPE public.refund_status AS ENUM ('pending', 'approved', 'rejected');

-- ==================== TABLES ====================

-- 1) billing_products
CREATE TABLE public.billing_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  type product_type NOT NULL,
  price numeric NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'MNT',
  duration_value integer,
  duration_unit text,
  metadata jsonb DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2) billing_orders
CREATE TABLE public.billing_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  product_id uuid REFERENCES public.billing_products(id),
  quantity integer NOT NULL DEFAULT 1,
  amount numeric NOT NULL,
  discount_amount numeric NOT NULL DEFAULT 0,
  total_amount numeric NOT NULL,
  currency text NOT NULL DEFAULT 'MNT',
  payment_method text,
  status order_status NOT NULL DEFAULT 'pending',
  reference_no text,
  promo_code text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz,
  expires_at timestamptz
);

-- 3) billing_payments
CREATE TABLE public.billing_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.billing_orders(id) ON DELETE CASCADE,
  gateway text NOT NULL,
  gateway_invoice_id text,
  gateway_txn_id text,
  request_payload jsonb,
  response_payload jsonb,
  status payment_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4) user_entitlements
CREATE TABLE public.user_entitlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  entitlement_type text NOT NULL,
  source_order_id uuid REFERENCES public.billing_orders(id),
  status entitlement_status NOT NULL DEFAULT 'pending',
  starts_at timestamptz,
  ends_at timestamptz,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5) wallet_accounts
CREATE TABLE public.wallet_accounts (
  user_id uuid PRIMARY KEY,
  balance numeric NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 6) wallet_transactions
CREATE TABLE public.wallet_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.wallet_accounts(user_id),
  type wallet_txn_type NOT NULL,
  amount numeric NOT NULL,
  balance_before numeric NOT NULL DEFAULT 0,
  balance_after numeric NOT NULL DEFAULT 0,
  source_order_id uuid REFERENCES public.billing_orders(id),
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 7) promo_codes
CREATE TABLE public.promo_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  discount_type text NOT NULL DEFAULT 'percentage',
  discount_value numeric NOT NULL DEFAULT 0,
  max_uses integer,
  used_count integer NOT NULL DEFAULT 0,
  expires_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 8) refund_requests
CREATE TABLE public.refund_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.billing_orders(id),
  user_id uuid NOT NULL,
  reason text NOT NULL,
  status refund_status NOT NULL DEFAULT 'pending',
  admin_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 9) webhook_logs
CREATE TABLE public.webhook_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gateway text NOT NULL,
  event_type text,
  payload jsonb,
  verification_status text,
  processing_status text,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ==================== RLS ====================

ALTER TABLE public.billing_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refund_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_logs ENABLE ROW LEVEL SECURITY;

-- billing_products: everyone can view active, admin manages all
CREATE POLICY "Products viewable by everyone" ON public.billing_products FOR SELECT USING (true);
CREATE POLICY "Admins manage products" ON public.billing_products FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- billing_orders
CREATE POLICY "Users view own orders" ON public.billing_orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create own orders" ON public.billing_orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins manage orders" ON public.billing_orders FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- billing_payments
CREATE POLICY "Users view own payments" ON public.billing_payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.billing_orders o WHERE o.id = order_id AND o.user_id = auth.uid())
);
CREATE POLICY "Admins manage payments" ON public.billing_payments FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- user_entitlements
CREATE POLICY "Users view own entitlements" ON public.user_entitlements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins manage entitlements" ON public.user_entitlements FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- wallet_accounts
CREATE POLICY "Users view own wallet" ON public.wallet_accounts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create own wallet" ON public.wallet_accounts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins manage wallets" ON public.wallet_accounts FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- wallet_transactions
CREATE POLICY "Users view own transactions" ON public.wallet_transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins manage transactions" ON public.wallet_transactions FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- promo_codes: everyone can view active, admin manages
CREATE POLICY "Promo codes viewable" ON public.promo_codes FOR SELECT USING (true);
CREATE POLICY "Admins manage promos" ON public.promo_codes FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- refund_requests
CREATE POLICY "Users view own refunds" ON public.refund_requests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create refund requests" ON public.refund_requests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins manage refunds" ON public.refund_requests FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- webhook_logs: admin only
CREATE POLICY "Admins view webhook logs" ON public.webhook_logs FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- ==================== TRIGGERS ====================

CREATE TRIGGER update_billing_products_updated_at BEFORE UPDATE ON public.billing_products
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_billing_orders_updated_at BEFORE UPDATE ON public.billing_orders
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_billing_payments_updated_at BEFORE UPDATE ON public.billing_payments
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_refund_requests_updated_at BEFORE UPDATE ON public.refund_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_wallet_accounts_updated_at BEFORE UPDATE ON public.wallet_accounts
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
