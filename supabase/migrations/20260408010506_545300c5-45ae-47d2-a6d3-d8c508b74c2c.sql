
-- Drop the current insert policy that allows admins to insert any role
DROP POLICY IF EXISTS "Admins can insert roles" ON public.user_roles;

-- Recreate: admins can insert non-super_admin roles; only super_admins can insert super_admin
CREATE POLICY "Admins can insert roles"
ON public.user_roles FOR INSERT
WITH CHECK (
  (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  AND (
    role != 'super_admin'::app_role
    OR public.has_role(auth.uid(), 'super_admin')
  )
);

-- Also restrict UPDATE to prevent changing role to super_admin unless you are super_admin
DROP POLICY IF EXISTS "Admins can update roles" ON public.user_roles;

CREATE POLICY "Admins can update roles"
ON public.user_roles FOR UPDATE
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
WITH CHECK (
  role != 'super_admin'::app_role
  OR public.has_role(auth.uid(), 'super_admin')
);
