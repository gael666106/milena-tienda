// ============================================
// MILENA - Sistema de Productos + Carrito + Admin
// ============================================

const STORAGE_PRODUCTOS = 'milena_productos';
const STORAGE_CARRITO = 'milena_carrito';
const ADMIN_PASSWORD = 'milena2026'; // Cambia esta contraseña

// Productos por defecto (se usan solo la primera vez)
const productosDefault = [
  {
    id: 'yan-1',
    marca: 'yanbal',
    nombre: 'Perfume Yanbal 1',
    descripcion: 'Fragancia elegante y duradera',
    precio: 180,
    stock: 5,
    imagen: '',
    activo: true
  },
  {
    id: 'yan-2',
    marca: 'yanbal',
    nombre: 'Perfume Yanbal 2',
    descripcion: 'Aroma fresco y sofisticado',
    precio: 195,
    stock: 3,
    imagen: '',
    activo: true
  },
  {
    id: 'yan-3',
    marca: 'yanbal',
    nombre: 'Perfume Yanbal 3',
    descripcion: 'Notas florales intensas',
    precio: 210,
    stock: 0,
    imagen: '',
    activo: true
  },
  {
    id: 'esi-1',
    marca: 'esika',
    nombre: 'Perfume Ésika 1',
    descripcion: 'Fragancia moderna y atractiva',
    precio: 150,
    stock: 8,
    imagen: '',
    activo: true
  },
  {
    id: 'esi-2',
    marca: 'esika',
    nombre: 'Perfume Ésika 2',
    descripcion: 'Aroma dulce y sensual',
    precio: 165,
    stock: 4,
    imagen: '',
    activo: true
  },
  {
    id: 'esi-3',
    marca: 'esika',
    nombre: 'Perfume Ésika 3',
    descripcion: 'Notas cítricas y frescas',
    precio: 140,
    stock: 2,
    imagen: '',
    activo: true
  }
];

// ---------- PRODUCTOS ----------
function obtenerProductos() {
  const data = localStorage.getItem(STORAGE_PRODUCTOS);
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      return [...productosDefault];
    }
  }
  // Primera vez: guardar defaults
  localStorage.setItem(STORAGE_PRODUCTOS, JSON.stringify(productosDefault));
  return [...productosDefault];
}

function guardarProductos(productos) {
  localStorage.setItem(STORAGE_PRODUCTOS, JSON.stringify(productos));
}

function obtenerProductoPorId(id) {
  return obtenerProductos().find(p => p.id === id);
}

// ---------- CARRITO ----------
function obtenerCarrito() {
  const data = localStorage.getItem(STORAGE_CARRITO);
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      return [];
    }
  }
  return [];
}

function guardarCarrito(carrito) {
  localStorage.setItem(STORAGE_CARRITO, JSON.stringify(carrito));
  actualizarContadorCarrito();
}

function agregarAlCarrito(idProducto, cantidad = 1) {
  const producto = obtenerProductoPorId(idProducto);
  if (!producto || !producto.activo) {
    alert('Producto no disponible');
    return false;
  }
  if (producto.stock <= 0) {
    alert('Este producto está agotado');
    return false;
  }

  let carrito = obtenerCarrito();
  const item = carrito.find(i => i.id === idProducto);

  if (item) {
    const nuevaCantidad = item.cantidad + cantidad;
    if (nuevaCantidad > producto.stock) {
      alert(`Solo hay ${producto.stock} unidades disponibles`);
      return false;
    }
    item.cantidad = nuevaCantidad;
  } else {
    if (cantidad > producto.stock) {
      alert(`Solo hay ${producto.stock} unidades disponibles`);
      return false;
    }
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      marca: producto.marca,
      precio: producto.precio,
      cantidad: cantidad
    });
  }

  guardarCarrito(carrito);
  return true;
}

function actualizarCantidadCarrito(idProducto, cantidad) {
  let carrito = obtenerCarrito();
  const item = carrito.find(i => i.id === idProducto);
  if (!item) return;

  const producto = obtenerProductoPorId(idProducto);
  if (cantidad <= 0) {
    carrito = carrito.filter(i => i.id !== idProducto);
  } else if (producto && cantidad > producto.stock) {
    alert(`Solo hay ${producto.stock} unidades disponibles`);
    return;
  } else {
    item.cantidad = cantidad;
  }
  guardarCarrito(carrito);
}

function eliminarDelCarrito(idProducto) {
  let carrito = obtenerCarrito().filter(i => i.id !== idProducto);
  guardarCarrito(carrito);
}

function vaciarCarrito() {
  localStorage.removeItem(STORAGE_CARRITO);
  actualizarContadorCarrito();
}

function totalCarrito() {
  return obtenerCarrito().reduce((sum, item) => sum + item.precio * item.cantidad, 0);
}

function cantidadTotalCarrito() {
  return obtenerCarrito().reduce((sum, item) => sum + item.cantidad, 0);
}

function actualizarContadorCarrito() {
  const contador = document.getElementById('contador-carrito');
  if (contador) {
    const total = cantidadTotalCarrito();
    contador.textContent = total;
    contador.style.display = total > 0 ? 'inline-flex' : 'none';
  }
}

// ---------- RENDER PRODUCTOS ----------
function renderProductos(marcaFiltro, contenedorId) {
  const contenedor = document.getElementById(contenedorId);
  if (!contenedor) return;

  const productos = obtenerProductos().filter(p => {
    if (!p.activo) return false;
    if (marcaFiltro && p.marca !== marcaFiltro) return false;
    return true;
  });

  if (productos.length === 0) {
    contenedor.innerHTML = `
      <div class="sin-productos">
        <p>No hay productos disponibles por el momento.</p>
      </div>`;
    return;
  }

  contenedor.innerHTML = productos.map(p => {
    const agotado = p.stock <= 0;
    const stockTexto = agotado
      ? '<span class="badge-agotado">Agotado</span>'
      : `<span class="badge-stock">${p.stock} disponibles</span>`;

    const imagenHtml = p.imagen
      ? `<img src="${p.imagen}" alt="${p.nombre}" loading="lazy">`
      : `<div class="foto-placeholder">📷</div>`;

    return `
      <article class="producto ${agotado ? 'agotado' : ''}" data-id="${p.id}">
        <div class="foto">
          ${imagenHtml}
        </div>
        <h3>${p.nombre}</h3>
        <p class="descripcion">${p.descripcion || ''}</p>
        <div class="precio-stock">
          <strong class="precio">Bs. ${Number(p.precio).toFixed(0)}</strong>
          ${stockTexto}
        </div>
        ${agotado
          ? `<button class="btn-disabled" disabled>Agotado</button>`
          : `<button class="btn-agregar" onclick="agregarYNotificar('${p.id}')">
               🛒 Agregar al carrito
             </button>`
        }
      </article>
    `;
  }).join('');
}

function agregarYNotificar(id) {
  if (agregarAlCarrito(id, 1)) {
    // Pequeña notificación visual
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
}

// ---------- RENDER CARRITO ----------
function renderCarrito() {
  const contenedor = document.getElementById('lista-carrito');
  const totalEl = document.getElementById('total-carrito');
  const vacioEl = document.getElementById('carrito-vacio');
  const contenidoEl = document.getElementById('carrito-contenido');

  if (!contenedor) return;

  const carrito = obtenerCarrito();

  if (carrito.length === 0) {
    if (vacioEl) vacioEl.style.display = 'block';
    if (contenidoEl) contenidoEl.style.display = 'none';
    return;
  }

  if (vacioEl) vacioEl.style.display = 'none';
  if (contenidoEl) contenidoEl.style.display = 'block';

  contenedor.innerHTML = carrito.map(item => {
    const producto = obtenerProductoPorId(item.id);
    const maxStock = producto ? producto.stock : item.cantidad;

    return `
      <div class="item-carrito" data-id="${item.id}">
        <div class="item-info">
          <h4>${item.nombre}</h4>
          <p class="item-marca">${item.marca === 'yanbal' ? 'Yanbal' : 'Ésika'}</p>
          <p class="item-precio">Bs. ${item.precio} c/u</p>
        </div>
        <div class="item-controles">
          <button class="btn-cant" onclick="cambiarCantidad('${item.id}', ${item.cantidad - 1})">−</button>
          <span class="cantidad">${item.cantidad}</span>
          <button class="btn-cant" onclick="cambiarCantidad('${item.id}', ${item.cantidad + 1})" ${item.cantidad >= maxStock ? 'disabled' : ''}>+</button>
        </div>
        <div class="item-subtotal">
          <strong>Bs. ${item.precio * item.cantidad}</strong>
          <button class="btn-eliminar" onclick="eliminarItem('${item.id}')" title="Eliminar">🗑️</button>
        </div>
      </div>
    `;
  }).join('');

  if (totalEl) {
    totalEl.textContent = `Bs. ${totalCarrito().toFixed(0)}`;
  }
}

function cambiarCantidad(id, nuevaCantidad) {
  actualizarCantidadCarrito(id, nuevaCantidad);
  renderCarrito();
}

function eliminarItem(id) {
  eliminarDelCarrito(id);
  renderCarrito();
}

function generarMensajeWhatsApp() {
  const carrito = obtenerCarrito();
  if (carrito.length === 0) return '';

  let mensaje = 'Hola Milena, quiero hacer el siguiente pedido:%0A%0A';
  carrito.forEach(item => {
    mensaje += `• ${item.nombre} (${item.marca === 'yanbal' ? 'Yanbal' : 'Ésika'}) x${item.cantidad} — Bs. ${item.precio * item.cantidad}%0A`;
  });
  mensaje += `%0A*Total: Bs. ${totalCarrito()}*%0A%0A¿Me confirmas disponibilidad y forma de pago?`;
  return mensaje;
}

function pedirPorWhatsApp() {
  const carrito = obtenerCarrito();
  if (carrito.length === 0) {
    alert('Tu carrito está vacío');
    return;
  }
  const mensaje = generarMensajeWhatsApp();
  window.open(`https://wa.me/59178785690?text=${mensaje}`, '_blank');
}

// ---------- ADMIN ----------
function verificarAdmin() {
  return sessionStorage.getItem('milena_admin') === 'ok';
}

function loginAdmin(password) {
  if (password === ADMIN_PASSWORD) {
    sessionStorage.setItem('milena_admin', 'ok');
    return true;
  }
  return false;
}

function logoutAdmin() {
  sessionStorage.removeItem('milena_admin');
}

function renderAdminProductos() {
  const contenedor = document.getElementById('admin-lista');
  if (!contenedor) return;

  const productos = obtenerProductos();

  if (productos.length === 0) {
    contenedor.innerHTML = '<p class="sin-productos">No hay productos. Agrega el primero.</p>';
    return;
  }

  contenedor.innerHTML = `
    <table class="tabla-admin">
      <thead>
        <tr>
          <th>Foto</th>
          <th>Producto</th>
          <th>Marca</th>
          <th>Precio</th>
          <th>Stock</th>
          <th>Estado</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        ${productos.map(p => {
          const thumb = p.imagen
            ? `<img src="${p.imagen}" alt="" class="thumb-admin">`
            : `<span class="thumb-vacio">📷</span>`;
          return `
          <tr class="${!p.activo ? 'inactivo' : ''} ${p.stock <= 0 ? 'sin-stock' : ''}">
            <td class="td-foto">${thumb}</td>
            <td>
              <strong>${p.nombre}</strong>
              <br><small>${p.descripcion || ''}</small>
            </td>
            <td>${p.marca === 'yanbal' ? 'Yanbal' : 'Ésika'}</td>
            <td>Bs. ${p.precio}</td>
            <td>${p.stock}</td>
            <td>
              ${p.activo
                ? (p.stock > 0 ? '<span class="badge-ok">Disponible</span>' : '<span class="badge-agotado">Agotado</span>')
                : '<span class="badge-off">Oculto</span>'}
            </td>
            <td class="acciones">
              <button class="btn-editar" onclick="editarProducto('${p.id}')">✏️</button>
              <button class="btn-toggle" onclick="toggleActivo('${p.id}')" title="${p.activo ? 'Ocultar' : 'Mostrar'}">
                ${p.activo ? '👁️' : '🙈'}
              </button>
              <button class="btn-borrar" onclick="borrarProducto('${p.id}')">🗑️</button>
            </td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  `;
}

function toggleActivo(id) {
  const productos = obtenerProductos();
  const p = productos.find(x => x.id === id);
  if (p) {
    p.activo = !p.activo;
    guardarProductos(productos);
    renderAdminProductos();
  }
}

function borrarProducto(id) {
  if (!confirm('¿Seguro que quieres eliminar este producto?')) return;
  const productos = obtenerProductos().filter(p => p.id !== id);
  guardarProductos(productos);
  // También quitar del carrito si está
  eliminarDelCarrito(id);
  renderAdminProductos();
}

function editarProducto(id) {
  const p = obtenerProductoPorId(id);
  if (!p) return;

  document.getElementById('form-titulo').textContent = 'Editar producto';
  document.getElementById('prod-id').value = p.id;
  document.getElementById('prod-nombre').value = p.nombre;
  document.getElementById('prod-descripcion').value = p.descripcion || '';
  document.getElementById('prod-marca').value = p.marca;
  document.getElementById('prod-precio').value = p.precio;
  document.getElementById('prod-stock').value = p.stock;
  document.getElementById('prod-imagen').value = p.imagen || '';
  document.getElementById('prod-activo').checked = p.activo;

  document.getElementById('form-producto').scrollIntoView({ behavior: 'smooth' });
}

function guardarProductoForm(e) {
  e.preventDefault();

  const id = document.getElementById('prod-id').value.trim();
  const nombre = document.getElementById('prod-nombre').value.trim();
  const descripcion = document.getElementById('prod-descripcion').value.trim();
  const marca = document.getElementById('prod-marca').value;
  const precio = parseFloat(document.getElementById('prod-precio').value) || 0;
  const stock = parseInt(document.getElementById('prod-stock').value) || 0;
  const imagen = document.getElementById('prod-imagen').value.trim();
  const activo = document.getElementById('prod-activo').checked;

  if (!nombre) {
    alert('El nombre es obligatorio');
    return;
  }

  let productos = obtenerProductos();

  if (id) {
    // Editar
    const idx = productos.findIndex(p => p.id === id);
    if (idx >= 0) {
      productos[idx] = { ...productos[idx], nombre, descripcion, marca, precio, stock, imagen, activo };
    }
  } else {
    // Nuevo
    const nuevoId = marca.substring(0, 3) + '-' + Date.now().toString(36);
    productos.push({
      id: nuevoId,
      nombre,
      descripcion,
      marca,
      precio,
      stock,
      imagen,
      activo
    });
  }

  guardarProductos(productos);
  limpiarFormulario();
  renderAdminProductos();
  alert('Producto guardado correctamente');
}

function limpiarFormulario() {
  document.getElementById('form-titulo').textContent = 'Agregar nuevo producto';
  document.getElementById('prod-id').value = '';
  document.getElementById('form-producto').reset();
  document.getElementById('prod-activo').checked = true;
}

// ---------- INICIALIZACIÓN COMÚN ----------
document.addEventListener('DOMContentLoaded', () => {
  actualizarContadorCarrito();
});
