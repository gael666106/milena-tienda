========================================
MILENA - Tienda de Perfumes y Cosméticos
========================================

Archivos incluidos:
- index.html      → Página de inicio
- yanbal.html     → Catálogo Yanbal (dinámico)
- esika.html      → Catálogo Ésika (dinámico)
- carrito.html    → Carrito de compras
- contacto.html   → Contacto y WhatsApp
- admin.html      → Panel de administración
- estilo.css      → Estilos
- productos.js    → Lógica de productos, carrito y admin

----------------------------------------
CÓMO USAR
----------------------------------------

1. Abre cualquier archivo HTML en el navegador (mejor con un servidor local
   o subiendo los archivos a un hosting).

2. COMPRADORES:
   - Navegan por Yanbal o Ésika
   - Agregan productos al carrito
   - Van al carrito, revisan cantidades y hacen clic en
     "Pedir por WhatsApp". Se abre WhatsApp con el pedido listo.

3. ADMINISTRADOR:
   - Entra a admin.html
   - Contraseña por defecto: milena2026
     (cámbiala en productos.js → ADMIN_PASSWORD)
   - Puedes:
     • Agregar nuevos productos
     • Editar nombre, descripción, precio, stock, imagen
     • Marcar como oculto / visible
     • Eliminar productos
     • El stock controla si aparece como "Agotado"

----------------------------------------
IMPORTANTE
----------------------------------------

Los productos y el carrito se guardan en el navegador (localStorage).

- Ideal para uso personal o en un solo dispositivo.
- Si abres la página en otro celular/computadora, los productos
  del admin NO aparecerán (cada navegador tiene su propia copia).

Para una tienda real donde todos vean los mismos productos:
  → Conectar a Firebase, Supabase u otro backend gratuito.
  Puedo ayudarte a hacerlo cuando quieras.

----------------------------------------
CAMBIAR CONTRASEÑA DE ADMIN
----------------------------------------

Abre productos.js y busca la línea:
  const ADMIN_PASSWORD = 'milena2026';
Cámbiala por la que quieras.
