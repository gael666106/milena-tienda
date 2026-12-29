// =====================================================
// MILENA - Productos en Supabase + carrito local
// =====================================================

const STORAGE_CARRITO = 'milena_carrito';
const BUCKET_PRODUCTOS = 'productos';
const ADMIN_UUID = '929bdbbe-8c0e-48fd-b67d-26afdbed8a74';
let productosEnMemoria = [];

// ---------- UTILIDADES ----------
function escaparHTML(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[caracter]));
}

function nombreMarca(marca) {
  return marca === 'yambal' ? 'Yambal' : 'Ésika';
}

// ---------- PRODUCTOS: SUPABASE ----------
async function obtenerProductos(incluirOcultos = false) {
  let consulta = window.supabaseClient
    .from('productos')
    .select('id, marca, nombre, descripcion, precio, stock, imagen, activo, created_at')
    .order('created_at', { ascending: false });

  if (!incluirOcultos) consulta = consulta.eq('activo', true);

  const { data, error } = await consulta;
  if (error) {
    console.error('No se pudieron cargar los productos:', error.message);
    throw error;
  }

  productosEnMemoria = data || [];
  return productosEnMemoria;
}

async function obtenerProductoPorId(id) {
  const encontrado = productosEnMemoria.find(p => String(p.id) === String(id));
  if (encontrado) return encontrado;

  const { data, error } = await window.supabaseClient
    .from('productos')
    .select('id, marca, nombre, descripcion, precio, stock, imagen, activo')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error al buscar producto:', error.message);
    return null;
  }
  return data;
}

// ---------- CARRITO: LOCALSTORAGE ----------
function obtenerCarrito() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_CARRITO) || '[]');
  } catch {
    return [];
  }
}

function guardarCarrito(carrito) {
  localStorage.setItem(STORAGE_CARRITO, JSON.stringify(carrito));
  actualizarContadorCarrito();
}

async function agregarAlCarrito(idProducto, cantidad = 1) {
  let producto = await obtenerProductoPorId(idProducto);

  if (!producto || !producto.activo) {
    alert('Producto no disponible');
    return false;
  }
  if (producto.stock <= 0) {
    alert('Este producto está agotado');
    return false;
  }

  const carrito = obtenerCarrito();
  const item = carrito.find(i => String(i.id) === String(idProducto));
  const nuevaCantidad = item ? item.cantidad + cantidad : cantidad;

  if (nuevaCantidad > producto.stock) {
    alert(`Solo hay ${producto.stock} unidades disponibles`);
    return false;
  }

  if (item) {
    item.cantidad = nuevaCantidad;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      marca: producto.marca,
      precio: Number(producto.precio),
      cantidad
    });
  }

  guardarCarrito(carrito);
  return true;
}

async function agregarYNotificar(id) {
  const agregado = await agregarAlCarrito(id, 1);
  if (!agregado) return;

  const btn = document.querySelector(`[data-id="${id}"] .btn-agregar`);
  if (btn) {
    const original = btn.innerHTML;
    btn.innerHTML = '✓ Agregado';
    btn.classList.add('agregado');
    setTimeout(() => {
      btn.innerHTML = original;
      btn.classList.remove('agregado');
    }, 1200);
  }
}

async function actualizarCantidadCarrito(idProducto, cantidad) {
  const carrito = obtenerCarrito();
  const item = carrito.find(i => String(i.id) === String(idProducto));
  if (!item) return;

  if (cantidad <= 0) {
    guardarCarrito(carrito.filter(i => String(i.id) !== String(idProducto)));
    return;
  }

  const producto = await obtenerProductoPorId(idProducto);
  if (producto && cantidad > producto.stock) {
    alert(`Solo hay ${producto.stock} unidades disponibles`);
    return;
  }

  item.cantidad = cantidad;
  guardarCarrito(carrito);
}

function eliminarDelCarrito(idProducto) {
  guardarCarrito(obtenerCarrito().filter(i => String(i.id) !== String(idProducto)));
}

function vaciarCarrito() {
  localStorage.removeItem(STORAGE_CARRITO);
  actualizarContadorCarrito();
}

function totalCarrito() {
  return obtenerCarrito().reduce((suma, item) => suma + Number(item.precio) * item.cantidad, 0);
}

function cantidadTotalCarrito() {
  return obtenerCarrito().reduce((suma, item) => suma + item.cantidad, 0);
}

function actualizarContadorCarrito() {
  const contador = document.getElementById('contador-carrito');
  if (!contador) return;
  const total = cantidadTotalCarrito();
  contador.textContent = total;
  contador.style.display = total > 0 ? 'inline-flex' : 'none';
}

// ---------- CATÁLOGOS ----------
async function renderProductos(marcaFiltro, contenedorId) {
  const contenedor = document.getElementById(contenedorId);
  if (!contenedor) return;

  contenedor.innerHTML = '<p class="sin-productos">Cargando productos...</p>';

  try {
    const productos = (await obtenerProductos(false))
      .filter(p => !marcaFiltro || p.marca === marcaFiltro);

    if (!productos.length) {
      contenedor.innerHTML = '<div class="sin-productos"><p>No hay productos disponibles por el momento.</p></div>';
      return;
    }

    contenedor.innerHTML = productos.map(p => {
      const agotado = Number(p.stock) <= 0;
      const imagenHtml = p.imagen
        ? `<img src="${escaparHTML(p.imagen)}" alt="${escaparHTML(p.nombre)}" loading="lazy">`
        : '<div class="foto-placeholder">📷</div>';

      return `
        <article class="producto ${agotado ? 'agotado' : ''}" data-id="${p.id}">
          <div class="foto">${imagenHtml}</div>
          <h3>${escaparHTML(p.nombre)}</h3>
          <p class="descripcion">${escaparHTML(p.descripcion || '')}</p>
          <div class="precio-stock">
            <strong class="precio">Bs. ${Number(p.precio).toFixed(2)}</strong>
            ${agotado
              ? '<span class="badge-agotado">Agotado</span>'
              : `<span class="badge-stock">${Number(p.stock)} disponibles</span>`}
          </div>
          ${agotado
            ? '<button class="btn-disabled" disabled>Agotado</button>'
            : `<button class="btn-agregar" onclick="agregarYNotificar(${p.id})">🛒 Agregar al carrito</button>`}
        </article>`;
    }).join('');
  } catch {
    contenedor.innerHTML = '<p class="sin-productos">No se pudieron cargar los productos. Intenta recargar la página.</p>';
  }
}


 // ---------- PORTADA: PRODUCTOS DESTACADOS ----------
async function renderProductosDestacados(contenedorId) {
  const contenedor = document.getElementById(contenedorId);
  if (!contenedor) return;

  contenedor.innerHTML = '<p class="sin-productos">Cargando productos destacados...</p>';
  try {
    const productos = (await obtenerProductos(false)).slice(0, 3);
    if (!productos.length) {
      contenedor.innerHTML = '<p class="sin-productos">Pronto tendremos productos destacados para ti.</p>';
      return;
    }

    contenedor.innerHTML = productos.map(p => {
      const agotado = Number(p.stock) <= 0;
      const imagen = p.imagen
        ? `<img src="${escaparHTML(p.imagen)}" alt="${escaparHTML(p.nombre)}" loading="lazy">`
        : '<div class="destacado-placeholder" aria-label="Imagen no disponible"><span>✧</span><small>Milena</small></div>';
      return `
        <article class="producto destacado-producto ${agotado ? 'agotado' : ''}" data-id="${p.id}">
          <div class="foto foto-destacada">${imagen}</div>
          <p class="marca-producto">${escaparHTML(nombreMarca(p.marca))}</p>
          <h3>${escaparHTML(p.nombre)}</h3>
          <div class="precio-stock">
            <strong class="precio">Bs. ${Number(p.precio).toFixed(2)}</strong>
            ${agotado ? '<span class="badge-agotado">Agotado</span>' : '<span class="badge-stock">Disponible</span>'}
          </div>
          ${agotado
            ? '<button class="btn-disabled" disabled>Agotado</button>'
            : `<button class="btn-agregar" onclick="agregarYNotificar(${p.id})">🛒 Agregar al carrito</button>`}
        </article>`;
    }).join('');
  } catch (error) {
    console.error('No se pudieron cargar los destacados:', error);
    contenedor.innerHTML = '<p class="sin-productos">No se pudieron cargar los productos. Visita nuestros catálogos.</p>';
  }
}

// ---------- PÁGINA CARRITO ----------
async function renderCarrito() {
  const contenedor = document.getElementById('lista-carrito');
  const totalEl = document.getElementById('total-carrito');
  const vacioEl = document.getElementById('carrito-vacio');
  const contenidoEl = document.getElementById('carrito-contenido');
  if (!contenedor) return;

  const carrito = obtenerCarrito();
  if (!carrito.length) {
    if (vacioEl) vacioEl.style.display = 'block';
    if (contenidoEl) contenidoEl.style.display = 'none';
    return;
  }

  if (vacioEl) vacioEl.style.display = 'none';
  if (contenidoEl) contenidoEl.style.display = 'block';

  contenedor.innerHTML = carrito.map(item => `
    <div class="item-carrito" data-id="${item.id}">
      <div class="item-info">
        <h4>${escaparHTML(item.nombre)}</h4>
        <p class="item-marca">${nombreMarca(item.marca)}</p>
        <p class="item-precio">Bs. ${Number(item.precio).toFixed(2)} c/u</p>
      </div>
      <div class="item-controles">
        <button class="btn-cant" onclick="cambiarCantidad(${item.id}, ${item.cantidad - 1})">−</button>
        <span class="cantidad">${item.cantidad}</span>
        <button class="btn-cant" onclick="cambiarCantidad(${item.id}, ${item.cantidad + 1})">+</button>
      </div>
      <div class="item-subtotal">
        <strong>Bs. ${(Number(item.precio) * item.cantidad).toFixed(2)}</strong>
        <button class="btn-eliminar" onclick="eliminarItem(${item.id})" title="Eliminar">🗑️</button>
      </div>
    </div>`).join('');

  if (totalEl) totalEl.textContent = `Bs. ${totalCarrito().toFixed(2)}`;
}

async function cambiarCantidad(id, nuevaCantidad) {
  await actualizarCantidadCarrito(id, nuevaCantidad);
  await renderCarrito();
}

async function eliminarItem(id) {
  eliminarDelCarrito(id);
  await renderCarrito();
}

function generarMensajeWhatsApp() {
  const carrito = obtenerCarrito();
  if (!carrito.length) return '';

  let mensaje = 'Hola Milena, quiero hacer el siguiente pedido:\n\n';
  carrito.forEach(item => {
    mensaje += `• ${item.nombre} (${nombreMarca(item.marca)}) x${item.cantidad} — Bs. ${(item.precio * item.cantidad).toFixed(2)}\n`;
  });
  mensaje += `\nTotal: Bs. ${totalCarrito().toFixed(2)}\n\n¿Me confirmas disponibilidad y forma de pago?`;
  return mensaje;
}

function pedirPorWhatsApp() {
  const carrito = obtenerCarrito();
  if (!carrito.length) {
    alert('Tu carrito está vacío');
    return;
  }
  const mensaje = encodeURIComponent(generarMensajeWhatsApp());
  window.open(`https://wa.me/59178785690?text=${mensaje}`, '_blank');
}

// ---------- ADMINISTRACIÓN: SUPABASE AUTH ----------
async function verificarAdmin() {
  const { data, error } = await window.supabaseClient.auth.getSession();
  if (error || !data.session) return false;

  // Solo la cuenta autorizada de Milena puede usar el panel.
  if (data.session.user.id !== ADMIN_UUID) {
    await window.supabaseClient.auth.signOut();
    return false;
  }
  return true;
}

async function logoutAdmin() {
  const { error } = await window.supabaseClient.auth.signOut();
  if (error) console.error('Error al cerrar sesión:', error.message);
}

async function renderAdminProductos() {
  const contenedor = document.getElementById('admin-lista');
  if (!contenedor) return;

  contenedor.innerHTML = '<p class="sin-productos">Cargando productos...</p>';
  try {
    const productos = await obtenerProductos(true);
    if (!productos.length) {
      contenedor.innerHTML = '<p class="sin-productos">Todavía no hay productos. Agrega el primero.</p>';
      return;
    }

    contenedor.innerHTML = `
      <table class="tabla-admin">
        <thead><tr>
          <th>Foto</th><th>Producto</th><th>Marca</th><th>Precio</th>
          <th>Stock</th><th>Estado</th><th>Acciones</th>
        </tr></thead>
        <tbody>
          ${productos.map(p => `
            <tr class="${!p.activo ? 'inactivo' : ''} ${p.stock <= 0 ? 'sin-stock' : ''}">
              <td class="td-foto">${p.imagen
                ? `<img src="${escaparHTML(p.imagen)}" alt="" class="thumb-admin">`
                : '<span class="thumb-vacio">📷</span>'}</td>
              <td><strong>${escaparHTML(p.nombre)}</strong><br><small>${escaparHTML(p.descripcion || '')}</small></td>
              <td>${nombreMarca(p.marca)}</td>
              <td>Bs. ${Number(p.precio).toFixed(2)}</td>
              <td>${Number(p.stock)}</td>
              <td>${p.activo
                ? (p.stock > 0 ? '<span class="badge-ok">Disponible</span>' : '<span class="badge-agotado">Agotado</span>')
                : '<span class="badge-off">Oculto</span>'}</td>
              <td class="acciones">
                <button class="btn-editar" onclick="editarProducto(${p.id})" title="Editar">✏️</button>
                <button class="btn-toggle" onclick="toggleActivo(${p.id})" title="${p.activo ? 'Ocultar' : 'Mostrar'}">${p.activo ? '👁️' : '🙈'}</button>
                <button class="btn-borrar" onclick="borrarProducto(${p.id})" title="Eliminar">🗑️</button>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>`;
  } catch (error) {
    contenedor.innerHTML = `<p class="sin-productos">No se pudo cargar la lista: ${escaparHTML(error.message)}</p>`;
  }
}

async function toggleActivo(id) {
  if (!(await verificarAdmin())) { alert('Debes iniciar sesión como administradora.'); return; }
  const producto = productosEnMemoria.find(p => String(p.id) === String(id));
  if (!producto) return;

  const { error } = await window.supabaseClient
    .from('productos')
    .update({ activo: !producto.activo })
    .eq('id', id);

  if (error) {
    alert('No se pudo cambiar la visibilidad: ' + error.message);
    return;
  }
  await renderAdminProductos();
}

async function borrarProducto(id) {
  if (!(await verificarAdmin())) { alert('Debes iniciar sesión como administradora.'); return; }
  if (!confirm('¿Seguro que quieres eliminar este producto?')) return;

  const { error } = await window.supabaseClient
    .from('productos')
    .delete()
    .eq('id', id);

  if (error) {
    alert('No se pudo eliminar el producto: ' + error.message);
    return;
  }
  eliminarDelCarrito(id);
  await renderAdminProductos();
}

async function editarProducto(id) {
  const p = await obtenerProductoPorId(id);
  if (!p) {
    alert('No se encontró el producto.');
    return;
  }

  document.getElementById('form-titulo').textContent = 'Editar producto';
  document.getElementById('prod-id').value = p.id;
  document.getElementById('prod-nombre').value = p.nombre;
  document.getElementById('prod-descripcion').value = p.descripcion || '';
  document.getElementById('prod-marca').value = p.marca;
  document.getElementById('prod-precio').value = p.precio;
  document.getElementById('prod-stock').value = p.stock;
  document.getElementById('prod-imagen').value = p.imagen || '';
  document.getElementById('prod-activo').checked = p.activo;
  const preview = document.getElementById('vista-previa');
  const previewImg = document.getElementById('preview-img');
  if (p.imagen) {
    previewImg.src = p.imagen;
    preview.style.display = 'block';
  } else {
    previewImg.src = '';
    preview.style.display = 'none';
  }
  document.getElementById('prod-archivo').value = '';
  document.getElementById('form-producto').scrollIntoView({ behavior: 'smooth' });
}

async function subirImagenProducto(archivo) {
  if (!archivo || !['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type)) {
    throw new Error('Formato de imagen no permitido. Usa JPG, PNG o WEBP.');
  }
  if (archivo.size > 2 * 1024 * 1024) throw new Error('La imagen supera el límite de 2 MB.');
  const extension = archivo.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '');
  const nombreArchivo = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension || 'jpg'}`;

  const { error } = await window.supabaseClient.storage
    .from(BUCKET_PRODUCTOS)
    .upload(nombreArchivo, archivo, {
      cacheControl: '3600',
      upsert: false,
      contentType: archivo.type
    });

  if (error) throw error;

  const { data } = window.supabaseClient.storage
    .from(BUCKET_PRODUCTOS)
    .getPublicUrl(nombreArchivo);

  return data.publicUrl;
}

async function guardarProductoForm(e) {
  e.preventDefault();
  if (!(await verificarAdmin())) { alert('La sesión no está autorizada. Inicia sesión nuevamente.'); return; }

  const id = document.getElementById('prod-id').value.trim();
  const nombre = document.getElementById('prod-nombre').value.trim();
  const descripcion = document.getElementById('prod-descripcion').value.trim();
  const marca = document.getElementById('prod-marca').value;
  const precio = Number(document.getElementById('prod-precio').value);
  const stock = Number.parseInt(document.getElementById('prod-stock').value, 10);
  const urlImagen = document.getElementById('prod-imagen').value.trim();
  const archivo = document.getElementById('prod-archivo').files[0];
  const activo = document.getElementById('prod-activo').checked;

  if (!nombre || !Number.isFinite(precio) || precio < 0 || !Number.isInteger(stock) || stock < 0) {
    alert('Revisa el nombre, el precio y el stock.');
    return;
  }

  const boton = document.querySelector('#form-producto button[type="submit"]');
  const textoOriginal = boton.textContent;
  boton.disabled = true;
  boton.textContent = 'Guardando...';

  try {
    let imagen = urlImagen;
    if (archivo) imagen = await subirImagenProducto(archivo);

    const producto = { nombre, descripcion, marca, precio, stock, imagen: imagen || null, activo };
    let resultado;

    if (id) {
      resultado = await window.supabaseClient
        .from('productos')
        .update(producto)
        .eq('id', id);
    } else {
      resultado = await window.supabaseClient
        .from('productos')
        .insert(producto);
    }

    if (resultado.error) throw resultado.error;

    limpiarFormulario();
    await renderAdminProductos();
    alert('Producto guardado correctamente en la tienda.');
  } catch (error) {
    alert('No se pudo guardar el producto: ' + error.message);
  } finally {
    boton.disabled = false;
    boton.textContent = textoOriginal;
  }
}

function limpiarFormulario() {
  const form = document.getElementById('form-producto');
  if (!form) return;
  document.getElementById('form-titulo').textContent = 'Agregar nuevo producto';
  document.getElementById('prod-id').value = '';
  form.reset();
  document.getElementById('prod-activo').checked = true;
  document.getElementById('vista-previa').style.display = 'none';
  document.getElementById('preview-img').src = '';
}

// ---------- INICIALIZACIÓN ----------
document.addEventListener('DOMContentLoaded', () => {
  actualizarContadorCarrito();
});
