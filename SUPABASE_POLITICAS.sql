-- MILENA: políticas de seguridad para productos y fotografías.
-- IMPORTANTE: verifica que este UUID sea el de la cuenta administradora de Milena
-- antes de ejecutar este archivo en el proyecto correcto de Supabase.
-- Este script NO se ejecuta automáticamente desde GitHub.

ALTER TABLE public.productos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Clientes pueden ver productos activos" ON public.productos;
CREATE POLICY "Clientes pueden ver productos activos"
ON public.productos FOR SELECT TO anon, authenticated
USING (activo = TRUE);

DROP POLICY IF EXISTS "Milena puede ver todos los productos" ON public.productos;
CREATE POLICY "Milena puede ver todos los productos"
ON public.productos FOR SELECT TO authenticated
USING (auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid);

DROP POLICY IF EXISTS "Milena puede crear productos" ON public.productos;
CREATE POLICY "Milena puede crear productos"
ON public.productos FOR INSERT TO authenticated
WITH CHECK (auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid);

DROP POLICY IF EXISTS "Milena puede editar productos" ON public.productos;
DROP POLICY IF EXISTS "Milena puede actualizar productos" ON public.productos;
CREATE POLICY "Milena puede editar productos"
ON public.productos FOR UPDATE TO authenticated
USING (auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid)
WITH CHECK (auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid);

DROP POLICY IF EXISTS "Milena puede eliminar productos" ON public.productos;
CREATE POLICY "Milena puede eliminar productos"
ON public.productos FOR DELETE TO authenticated
USING (auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid);

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.productos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.productos TO authenticated;

-- Storage: el bucket productos debe existir y estar configurado como público.
-- Público solo puede leer imágenes; únicamente Milena puede subir, actualizar y borrar.
DROP POLICY IF EXISTS "Lectura pública de imágenes de productos" ON storage.objects;
CREATE POLICY "Lectura pública de imágenes de productos"
ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'productos');

DROP POLICY IF EXISTS "Milena puede subir imágenes de productos" ON storage.objects;
CREATE POLICY "Milena puede subir imágenes de productos"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'productos'
  AND auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid
);

DROP POLICY IF EXISTS "Milena puede actualizar imágenes de productos" ON storage.objects;
CREATE POLICY "Milena puede actualizar imágenes de productos"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'productos'
  AND auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid
)
WITH CHECK (
  bucket_id = 'productos'
  AND auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid
);

DROP POLICY IF EXISTS "Milena puede eliminar imágenes de productos" ON storage.objects;
CREATE POLICY "Milena puede eliminar imágenes de productos"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'productos'
  AND auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid
);
