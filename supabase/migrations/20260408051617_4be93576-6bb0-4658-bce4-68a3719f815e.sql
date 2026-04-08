-- Drop the existing overly permissive UPDATE policy
DROP POLICY "Admins can update roles" ON public.user_roles;

-- Create a stricter UPDATE policy: only super_admins can update roles
CREATE POLICY "Super admins can update roles"
ON public.user_roles
FOR UPDATE
TO public
USING (has_role(auth.uid(), 'super_admin'))
WITH CHECK (true);