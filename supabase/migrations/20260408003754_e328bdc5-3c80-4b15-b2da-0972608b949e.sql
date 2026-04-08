
-- Remove the overly broad policy
DROP POLICY IF EXISTS "Public can see enabled gateway names" ON public.payment_settings;

-- Revoke broad SELECT and grant only safe columns
REVOKE SELECT ON public.payment_settings FROM anon, authenticated;
GRANT SELECT (id, gateway, is_enabled) ON public.payment_settings TO anon, authenticated;
