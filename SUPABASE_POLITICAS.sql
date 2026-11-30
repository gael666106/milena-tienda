-- MILENA: políticas de seguridad para public.productos
-- El UUID corresponde a la cuenta de Milena que se mostró en Supabase Auth.
-- Ejecuta este SQL en Supabase > SQL Editor.

-- Lectura pública de productos activos.
DROP POLICY IF EXISTS "Clientes pueden ver productos activos" ON public.productos;
CREATE POLICY "Clientes pueden ver productos activos"
ON public.productos
FOR SELECT
TO anon, authenticated
USING (activo = TRUE);

-- Milena puede consultar también los productos ocultos desde el panel.
DROP POLICY IF EXISTS "Milena puede ver todos los productos" ON public.productos;
CREATE POLICY "Milena puede ver todos los productos"
ON public.productos
FOR SELECT
TO authenticated
USING (auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid);

-- Solo la cuenta de Milena puede crear productos.
DROP POLICY IF EXISTS "Milena puede crear productos" ON public.productos;
CREATE POLICY "Milena puede crear productos"
ON public.productos
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid);

-- Solo la cuenta de Milena puede modificar productos.
DROP POLICY IF EXISTS "Milena puede actualizar productos" ON public.productos;
DROP POLICY IF EXISTS "Milena puede editar productos" ON public.productos;
CREATE POLICY "Milena puede editar productos"
ON public.productos
FOR UPDATE
TO authenticated
USING (auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid)
WITH CHECK (auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid);

-- Solo la cuenta de Milena puede eliminar productos.
DROP POLICY IF EXISTS "Milena puede eliminar productos" ON public.productos;
CREATE POLICY "Milena puede eliminar productos"
ON public.productos
FOR DELETE
TO authenticated
USING (auth.uid() = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74'::uuid);

-- Permisos SQL necesarios; RLS sigue controlando qué usuario puede operar.
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.productos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.productos TO authenticated;
