// ============ Billing Types ============

export type ProductType = 'vip' | 'server_rental' | 'tournament' | 'topup' | 'premium_unlock';
export type OrderStatus = 'pending' | 'paid' | 'failed' | 'expired' | 'refunded' | 'cancelled';
export type PaymentStatus = 'pending' | 'success' | 'failed' | 'expired';
export type EntitlementStatus = 'active' | 'expired' | 'revoked' | 'pending';
export type WalletTxnType = 'topup' | 'purchase' | 'refund' | 'admin_adjust' | 'bonus';
export type RefundStatus = 'pending' | 'approved' | 'rejected';
export type PaymentMethod = 'qpay' | 'balance' | 'bank_card' | 'manual';

export interface BillingProduct {
  id: string;
  code: string;
  name: string;
  description: string | null;
  type: ProductType;
  price: number;
  currency: string;
  duration_value: number | null;
  duration_unit: string | null;
  metadata: Record<string, any>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BillingOrder {
  id: string;
  user_id: string;
  product_id: string | null;
  quantity: number;
  amount: number;
  discount_amount: number;
  total_amount: number;
  currency: string;
  payment_method: string | null;
  status: OrderStatus;
  reference_no: string | null;
  promo_code: string | null;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
  paid_at: string | null;
  expires_at: string | null;
  // joined
  product?: BillingProduct;
}

export interface BillingPayment {
  id: string;
  order_id: string | null;
  gateway: string;
  gateway_invoice_id: string | null;
  gateway_txn_id: string | null;
  request_payload: any;
  response_payload: any;
  status: PaymentStatus;
  created_at: string;
  updated_at: string;
}

export interface UserEntitlement {
  id: string;
  user_id: string;
  entitlement_type: string;
  source_order_id: string | null;
  status: EntitlementStatus;
  starts_at: string | null;
  ends_at: string | null;
  metadata: Record<string, any>;
  created_at: string;
}

export interface WalletAccount {
  user_id: string;
  balance: number;
  updated_at: string;
}

export interface WalletTransaction {
  id: string;
  user_id: string;
  type: WalletTxnType;
  amount: number;
  balance_before: number;
  balance_after: number;
  source_order_id: string | null;
  note: string | null;
  created_at: string;
}

export interface PromoCode {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface RefundRequest {
  id: string;
  order_id: string | null;
  user_id: string;
  reason: string;
  status: RefundStatus;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface WebhookLog {
  id: string;
  gateway: string;
  event_type: string | null;
  payload: any;
  verification_status: string | null;
  processing_status: string | null;
  error_message: string | null;
  created_at: string;
}

// Checkout flow
export interface CheckoutState {
  product: BillingProduct;
  quantity: number;
  promoCode: string;
  paymentMethod: PaymentMethod;
  discount: number;
  total: number;
}


export interface PaymentSession {
  order_id: string;
  payment_id?: string | null;
  gateway: string;
  status: OrderStatus | PaymentStatus | string;
  gateway_invoice_id?: string | null;
  qr_text?: string | null;
  instructions?: string | null;
  expires_at?: string | null;
}
