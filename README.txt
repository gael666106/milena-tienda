MILENA - Tienda conectada a Supabase

ARCHIVOS
- index.html, yambal.html, esika.html, carrito.html, contacto.html
- admin.html
- estilo.css
- productos.js
- supabase.js
- SUPABASE_POLITICAS.sql

CAMBIOS
- Los productos se leen y guardan en la tabla public.productos de Supabase.
- El carrito continúa guardándose localmente en cada navegador.
- El acceso del administrador usa Supabase Authentication (correo y contraseña).
- Las fotos se suben al bucket público "productos".
- Se conserva el diseño original de la tienda.

ANTES DE PROBAR
1. En Supabase, confirma que la tabla public.productos tenga las columnas:
   id (bigint identity), marca, nombre, descripcion, precio, stock,
   imagen, activo, created_at.
2. El bucket de Storage debe llamarse exactamente productos y ser público.
3. Ejecuta SUPABASE_POLITICAS.sql en SQL Editor.
4. Verifica que el UUID de Milena en Authentication > Users sea exactamente:
   929bdbbe-8c0e-48fd-b67d-26afdbed8a74
   Si no coincide, NO ejecutes el SQL: reemplaza el UUID por el correcto.
5. En Supabase Authentication, la cuenta debe tener correo y contraseña válidos.
6. No publiques claves secret/service_role. supabase.js solo debe contener la
   clave publishable.

IMPORTANTE
La tabla está vacía según la última revisión compartida, por eso el catálogo
mostrará "No hay productos disponibles" hasta que Milena agregue productos
desde admin.html.

Para abrirlo, usa Live Server en VS Code y entra a index.html.
