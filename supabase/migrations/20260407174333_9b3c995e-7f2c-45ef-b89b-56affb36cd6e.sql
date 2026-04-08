
-- Revoke broad SELECT on servers table from anon and authenticated
REVOKE SELECT ON public.servers FROM anon, authenticated;

-- Grant SELECT on all columns EXCEPT rcon_password to anon and authenticated
GRANT SELECT (id, name, ip, port, map, max_players, current_players, status, category, tags, image_url, created_at, updated_at) ON public.servers TO anon, authenticated;

-- Grant full SELECT (including rcon_password) back for admin usage via service_role
-- (service_role already has full access by default)

-- Create a secure function for admins to fetch rcon_password
CREATE OR REPLACE FUNCTION public.get_server_rcon_password(p_server_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_password text;
BEGIN
  IF auth.uid() IS NULL OR NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin')) THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;

  SELECT rcon_password INTO v_password FROM public.servers WHERE id = p_server_id;
  RETURN v_password;
END;
$$;
