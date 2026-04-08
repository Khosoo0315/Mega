
-- Allow the view (running as invoker) to read enabled gateway rows
-- But only through the view which excludes the config column
CREATE POLICY "Public can see enabled gateway names"
ON public.payment_settings FOR SELECT
USING (is_enabled = true);
