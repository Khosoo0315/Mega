
-- Drop the public policy that allows reading config column
DROP POLICY IF EXISTS "Public can see enabled gateways" ON public.payment_settings;

-- Revoke all SELECT and grant only safe columns
REVOKE SELECT ON public.payment_settings FROM anon, authenticated;
GRANT SELECT (id, gateway, is_enabled) ON public.payment_settings TO anon, authenticated;

-- Recreate public policy for enabled gateways only (safe columns only accessible)
CREATE POLICY "Public can see enabled gateways"
ON public.payment_settings FOR SELECT
USING (is_enabled = true);
