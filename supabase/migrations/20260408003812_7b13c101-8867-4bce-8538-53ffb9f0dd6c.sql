
CREATE POLICY "Public can see enabled gateways"
ON public.payment_settings FOR SELECT
USING (is_enabled = true);
