
-- Remove the overly broad public SELECT policy
DROP POLICY IF EXISTS "Servers viewable by everyone" ON public.servers;

-- Revoke full SELECT and grant only safe columns to public
REVOKE SELECT ON public.servers FROM anon, authenticated;
GRANT SELECT (id, name, ip, port, map, current_players, max_players, status, category, tags, image_url, created_at, updated_at) ON public.servers TO anon, authenticated;

-- Re-add public SELECT policy (now only safe columns are accessible)
CREATE POLICY "Servers viewable by everyone"
ON public.servers FOR SELECT
USING (true);
