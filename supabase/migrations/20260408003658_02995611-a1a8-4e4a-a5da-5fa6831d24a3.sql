
-- Fix 1: Payment settings - hide config column from public
DROP POLICY IF EXISTS "Public can see enabled gateways" ON public.payment_settings;

-- Create a safe public view without config/credentials
CREATE OR REPLACE VIEW public.payment_gateways_public AS
  SELECT id, gateway, is_enabled
  FROM public.payment_settings
  WHERE is_enabled = true;

GRANT SELECT ON public.payment_gateways_public TO anon, authenticated;

-- Fix 2: User roles - prevent privilege escalation
-- Drop the existing ALL policy and replace with proper ones
DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;

CREATE POLICY "Admins can select roles"
ON public.user_roles FOR SELECT
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins can insert roles"
ON public.user_roles FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins can update roles"
ON public.user_roles FOR UPDATE
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins can delete roles"
ON public.user_roles FOR DELETE
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
