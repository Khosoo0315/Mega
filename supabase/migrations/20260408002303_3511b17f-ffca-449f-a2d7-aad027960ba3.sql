
-- Fix 1: Restrict profiles SELECT policy
DROP POLICY IF EXISTS "Profiles viewable by everyone" ON public.profiles;

CREATE POLICY "Users view own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins view all profiles"
ON public.profiles FOR SELECT
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

-- Fix 2: Restrict banner storage write policies to admins only
DROP POLICY IF EXISTS "Admins can upload banners" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update banners" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete banners" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload banners" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update banners" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete banners" ON storage.objects;

CREATE POLICY "Admins can upload banners" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'banners' AND public.has_role(auth.uid(), 'admin'::app_role)
  );

CREATE POLICY "Admins can update banners" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'banners' AND public.has_role(auth.uid(), 'admin'::app_role)
  );

CREATE POLICY "Admins can delete banners" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'banners' AND public.has_role(auth.uid(), 'admin'::app_role)
  );
