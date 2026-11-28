# MILENA — preparación de Supabase

Este documento prepara el backend compartido sin cambiar todavía el sitio publicado.

## Qué prepara

- Tabla `products` para el catálogo compartido de Yanbal (código interno `yambal`) y Ésika (`esika`).
- Lectura pública únicamente de productos activos.
- Altas, cambios y eliminaciones reservadas a usuarios autenticados registrados como administradores.
- Bucket público `product-images` para mostrar fotos; solo administradores pueden subir, cambiar o borrar archivos.
- Políticas RLS activadas para las tablas.

## Pasos cuando el propietario esté listo

1. Crear un proyecto en Supabase.
2. Abrir **SQL Editor** y ejecutar el contenido completo de `supabase/schema.sql`.
3. En **Authentication > Users**, crear el usuario de Milena con su correo y una contraseña que ella controle.
4. Copiar el UUID de ese usuario.
5. En SQL Editor ejecutar, sustituyendo el UUID por el real:

```sql
insert into public.admins (user_id)
values ('UUID-REAL-DEL-USUARIO');
```

6. Guardar de forma privada el **Project URL** y la **anon/publishable key** para configurar el sitio. Nunca colocar la `service_role` key en HTML, JavaScript del navegador, GitHub ni mensajes.
7. Probar las políticas con una sesión de administrador y otra sesión pública antes de migrar el catálogo.

## Importante

- No insertar usuarios administradores desde el navegador. La tabla `admins` no tiene políticas de escritura para usuarios normales.
- No se ha cambiado `admin.html`, `productos.js` ni los catálogos existentes.
- Los productos de ejemplo actuales no se migran automáticamente; primero hay que revisar cuáles son productos reales.
- La marca se almacena como `yambal` para mantener compatibilidad con el código actual, aunque en pantalla debe mostrarse como **Yanbal**.
- La conexión del frontend, el inicio/cierre de sesión y la migración del carrito se harán en una fase posterior, después de configurar y probar el proyecto Supabase.
