CREATE OR REPLACE FUNCTION public.grant_user_role(target_user_id uuid, target_role public.app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  actor_is_super_admin boolean;
  actor_is_admin boolean;
BEGIN
  actor_is_super_admin := public.has_role(auth.uid(), 'super_admin');
  actor_is_admin := public.has_role(auth.uid(), 'admin');

  IF auth.uid() IS NULL OR NOT (actor_is_super_admin OR actor_is_admin) THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;

  IF target_user_id IS NULL THEN
    RAISE EXCEPTION 'Target user is required';
  END IF;

  IF NOT actor_is_super_admin AND target_role = 'super_admin' THEN
    RAISE EXCEPTION 'Only super_admin can grant super_admin';
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (target_user_id, target_role)
  ON CONFLICT (user_id, role) DO NOTHING;
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_user_role(target_user_id uuid, target_role public.app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  actor_is_super_admin boolean;
  actor_is_admin boolean;
  super_admin_count integer;
BEGIN
  actor_is_super_admin := public.has_role(auth.uid(), 'super_admin');
  actor_is_admin := public.has_role(auth.uid(), 'admin');

  IF auth.uid() IS NULL OR NOT (actor_is_super_admin OR actor_is_admin) THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;

  IF target_user_id IS NULL THEN
    RAISE EXCEPTION 'Target user is required';
  END IF;

  IF target_user_id = auth.uid() AND target_role IN ('admin', 'super_admin') THEN
    RAISE EXCEPTION 'You cannot remove your own admin role here';
  END IF;

  IF NOT actor_is_super_admin AND target_role IN ('admin', 'super_admin') THEN
    RAISE EXCEPTION 'Only super_admin can revoke admin roles';
  END IF;

  IF target_role = 'super_admin' THEN
    SELECT count(*) INTO super_admin_count FROM public.user_roles WHERE role = 'super_admin';
    IF super_admin_count <= 1 AND EXISTS (
      SELECT 1 FROM public.user_roles WHERE user_id = target_user_id AND role = 'super_admin'
    ) THEN
      RAISE EXCEPTION 'At least one super_admin must remain';
    END IF;
  END IF;

  DELETE FROM public.user_roles
  WHERE user_id = target_user_id AND role = target_role;
END;
$$;

CREATE OR REPLACE FUNCTION public.list_admin_users()
RETURNS TABLE (
  user_id uuid,
  username text,
  steam_id text,
  avatar_url text,
  roles public.app_role[]
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin')) THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;

  RETURN QUERY
  SELECT
    p.user_id,
    p.username,
    p.steam_id,
    p.avatar_url,
    COALESCE(array_agg(ur.role ORDER BY ur.role) FILTER (WHERE ur.role IS NOT NULL), ARRAY['user'::public.app_role])
  FROM public.profiles p
  LEFT JOIN public.user_roles ur ON ur.user_id = p.user_id
  GROUP BY p.user_id, p.username, p.steam_id, p.avatar_url, p.created_at
  ORDER BY p.username NULLS LAST, p.created_at NULLS LAST;
END;
$$;

GRANT EXECUTE ON FUNCTION public.grant_user_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_user_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_admin_users() TO authenticated;
