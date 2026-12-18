ALTER POLICY "Public reads settings" ON public.site_settings USING (id = 1);
ALTER POLICY "Signed-in reads settings" ON public.site_settings USING (id = 1);