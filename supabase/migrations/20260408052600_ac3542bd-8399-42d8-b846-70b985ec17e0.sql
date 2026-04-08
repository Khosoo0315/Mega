-- 1. Fix INSERT policy: only super_admin can assign admin or super_admin roles
DROP POLICY "Admins can insert roles" ON public.user_roles;
CREATE POLICY "Admins can insert roles" ON public.user_roles
  FOR INSERT TO public
  WITH CHECK (
    (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'super_admin'::app_role))
    AND (
      (role NOT IN ('admin'::app_role, 'super_admin'::app_role))
      OR has_role(auth.uid(), 'super_admin'::app_role)
    )
  );

-- 2. Fix DELETE policy: only super_admin can delete admin/super_admin roles
DROP POLICY "Admins can delete roles" ON public.user_roles;
CREATE POLICY "Admins can delete roles" ON public.user_roles
  FOR DELETE TO public
  USING (
    (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'super_admin'::app_role))
    AND (
      (role NOT IN ('admin'::app_role, 'super_admin'::app_role))
      OR has_role(auth.uid(), 'super_admin'::app_role)
    )
  );

-- 3. Fix UPDATE WITH CHECK(true) warning
DROP POLICY "Super admins can update roles" ON public.user_roles;
CREATE POLICY "Super admins can update roles" ON public.user_roles
  FOR UPDATE TO public
  USING (has_role(auth.uid(), 'super_admin'::app_role))
  WITH CHECK (
    (role NOT IN ('admin'::app_role, 'super_admin'::app_role))
    OR has_role(auth.uid(), 'super_admin'::app_role)
  );

-- 4. Fix promo codes public exposure: restrict to authenticated users only
DROP POLICY "Promo codes viewable" ON public.promo_codes;
CREATE POLICY "Promo codes viewable by authenticated"
  ON public.promo_codes
  FOR SELECT TO authenticated
  USING (is_active = true);