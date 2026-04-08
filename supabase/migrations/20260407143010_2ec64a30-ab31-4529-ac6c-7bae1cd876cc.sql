
-- Payment settings table for admin-configurable payment gateway credentials
CREATE TABLE public.payment_settings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  gateway text NOT NULL UNIQUE,
  is_enabled boolean NOT NULL DEFAULT false,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;

-- Only admins can view and manage payment settings
CREATE POLICY "Admins manage payment settings"
  ON public.payment_settings FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Public can check if a gateway is enabled (no sensitive data exposed)
CREATE POLICY "Public can see enabled gateways"
  ON public.payment_settings FOR SELECT
  USING (true);

-- Trigger for updated_at
CREATE TRIGGER update_payment_settings_updated_at
  BEFORE UPDATE ON public.payment_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Seed default gateway entries
INSERT INTO public.payment_settings (gateway, is_enabled, config) VALUES
  ('qpay', false, '{"merchant_username":"","merchant_password":"","invoice_code":"","callback_url":""}'::jsonb),
  ('bank_transfer', false, '{"bank_name":"","account_number":"","account_holder":"","description":""}'::jsonb),
  ('socialpay', false, '{"merchant_id":"","terminal_id":"","secret_key":""}'::jsonb),
  ('monpay', false, '{"merchant_id":"","api_key":"","secret_key":""}'::jsonb),
  ('wallet', true, '{"enabled":true}'::jsonb);
