import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, delay } from 'rxjs';
import { environment } from '../../environments/environment';

/* ------------------------------------------------------------------ */
/*  In-memory mock API for demo mode                                  */
/*  Intercepts all /api calls and serves local data                   */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = 'inventario-demo-data';
const DELAY_MS = 250;

interface DemoProducto {
  id: number;
  nombre: string;
  categoria: string;
  precio_compra: number;
  precio_venta: number;
  stock_unidades: number;
  unidades_por_caja: number;
  deleted_at?: string | null;
}

interface DemoVenta {
  id: number;
  producto_id: number;
  producto_nombre: string;
  tipo: 'unidad' | 'caja';
  cantidad: number;
  total: number;
  fecha: string;
}

interface DemoGasto {
  id: number;
  concepto: string;
  monto: number;
  fecha: string;
}

interface DemoUsuario {
  id: number;
  nombre: string;
  cedula: string;
  usuario: string;
  contrasena: string;
  role: 'admin' | 'usuario';
}

interface DemoVentaEliminada {
  id: number;
  venta_original_id: number | null;
  producto_id: number;
  producto_nombre: string;
  tipo: string;
  cantidad: number;
  total: number;
  fecha_venta_original: string;
  unidades_devueltas: number;
  eliminado_por: { id: number; nombre: string };
  motivo: string;
  created_at: string;
}

interface DemoState {
  productos: DemoProducto[];
  ventas: DemoVenta[];
  gastos: DemoGasto[];
  usuarios: DemoUsuario[];
  ventasEliminadas: DemoVentaEliminada[];
  cajaBase: number;
  nextIds: { producto: number; venta: number; gasto: number; usuario: number; eliminada: number };
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function seedState(): DemoState {
  const hoy = today();
  return {
    productos: [
      { id: 1, nombre: 'Arroz 1kg', categoria: 'Granos', precio_compra: 2800, precio_venta: 3500, stock_unidades: 50, unidades_por_caja: 24 },
      { id: 2, nombre: 'Frijol 1kg', categoria: 'Granos', precio_compra: 3200, precio_venta: 4000, stock_unidades: 30, unidades_por_caja: 12 },
      { id: 3, nombre: 'Aceite 1L', categoria: 'Aceites', precio_compra: 5000, precio_venta: 7000, stock_unidades: 25, unidades_por_caja: 12 },
      { id: 4, nombre: 'Azúcar 3kg', categoria: 'Endulzantes', precio_compra: 4500, precio_venta: 6000, stock_unidades: 3, unidades_por_caja: 10 },
      { id: 5, nombre: 'Sal 2kg', categoria: 'Condimentos', precio_compra: 1200, precio_venta: 1800, stock_unidades: 40, unidades_por_caja: 20 },
      { id: 6, nombre: 'Pasta 500g', categoria: 'Granos', precio_compra: 1800, precio_venta: 2500, stock_unidades: 4, unidades_por_caja: 24 },
      { id: 7, nombre: 'Leche 1L', categoria: 'Lácteos', precio_compra: 3000, precio_venta: 4200, stock_unidades: 1, unidades_por_caja: 6 },
      { id: 8, nombre: 'Huevos (30u)', categoria: 'Proteínas', precio_compra: 8000, precio_venta: 12000, stock_unidades: 15, unidades_por_caja: 1 },
      { id: 9, nombre: 'Harina 1kg', categoria: 'Harinas', precio_compra: 2200, precio_venta: 3000, stock_unidades: 35, unidades_por_caja: 12 },
      { id: 10, nombre: 'Café 500g', categoria: 'Bebidas', precio_compra: 6000, precio_venta: 9000, stock_unidades: 20, unidades_por_caja: 6 },
    ],
    ventas: [
      { id: 1, producto_id: 1, producto_nombre: 'Arroz 1kg', tipo: 'unidad', cantidad: 5, total: 17500, fecha: hoy },
      { id: 2, producto_id: 3, producto_nombre: 'Aceite 1L', tipo: 'unidad', cantidad: 2, total: 14000, fecha: hoy },
      { id: 3, producto_id: 10, producto_nombre: 'Café 500g', tipo: 'unidad', cantidad: 3, total: 27000, fecha: hoy },
      { id: 4, producto_id: 8, producto_nombre: 'Huevos (30u)', tipo: 'unidad', cantidad: 1, total: 12000, fecha: hoy },
    ],
    gastos: [
      { id: 1, concepto: 'Bolsas plásticas', monto: 5000, fecha: hoy },
      { id: 2, concepto: 'Transporte mercancía', monto: 15000, fecha: hoy },
    ],
    usuarios: [
      { id: 1, nombre: 'Admin Demo', cedula: '12345678', usuario: 'admin', contrasena: 'admin123', role: 'admin' },
      { id: 2, nombre: 'Vendedor Demo', cedula: '87654321', usuario: 'vendedor', contrasena: 'vend123', role: 'usuario' },
    ],
    ventasEliminadas: [],
    cajaBase: 100000,
    nextIds: { producto: 11, venta: 5, gasto: 3, usuario: 3, eliminada: 1 },
  };
}

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return seedState();
}

function saveState(state: DemoState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* ignore */ }
}

let _state: DemoState | null = null;
function getState(): DemoState {
  if (!_state) _state = loadState();
  return _state;
}
function persist(): void {
  if (_state) saveState(_state);
}

function ok<T>(body: T) {
  return of(new HttpResponse({ status: 200, body })).pipe(delay(DELAY_MS));
}

function err(status: number, message: string) {
  return of(new HttpResponse({ status, body: { error: message, message } })).pipe(delay(DELAY_MS));
}

function extractId(url: string): number {
  const parts = url.split('/');
  return parseInt(parts[parts.length - 1], 10);
}

function activeProductos(s: DemoState): DemoProducto[] {
  return s.productos.filter(p => !p.deleted_at);
}

/* ------------------------------------------------------------------ */

function handleAuth(method: string, path: string, body: any) {
  if (method === 'POST' && path === '/auth/login') {
    const s = getState();
    const user = s.usuarios.find(u => u.usuario === body?.usuario && u.contrasena === body?.contrasena);
    if (!user) return err(401, 'Credenciales inválidas');
    return ok({
      token: `demo-token-${user.id}-${Date.now()}`,
      user: { id: user.id, usuario: user.usuario, nombre: user.nombre, role: user.role },
    });
  }
  if (method === 'POST' && path === '/auth/logout') {
    return ok({ message: 'Sesión cerrada' });
  }
  return null;
}

function handleDashboard(method: string, path: string) {
  if (method === 'GET' && path === '/dashboard/resumen') {
    const s = getState();
    const hoy = today();
    const ventasHoy = s.ventas.filter(v => v.fecha === hoy);
    const gastosHoy = s.gastos.filter(g => g.fecha === hoy);
    const totalVentas = ventasHoy.reduce((sum, v) => sum + v.total, 0);
    const totalGastos = gastosHoy.reduce((sum, g) => sum + g.monto, 0);

    // Compute cost for ventas
    let costoTotal = 0;
    for (const v of ventasHoy) {
      const prod = s.productos.find(p => p.id === v.producto_id);
      if (prod) {
        const unidades = v.tipo === 'caja' ? v.cantidad * prod.unidades_por_caja : v.cantidad;
        costoTotal += prod.precio_compra * unidades;
      }
    }

    const criticos = activeProductos(s).filter(p => p.stock_unidades <= 5);

    return ok({
      ventas_hoy: totalVentas,
      gastos_hoy: totalGastos,
      caja_actual: s.cajaBase + totalVentas - totalGastos,
      ganancia_neta: totalVentas - costoTotal - totalGastos,
      productos_criticos: criticos.map(p => ({
        id: p.id, nombre: p.nombre, categoria: p.categoria,
        precio_compra: String(p.precio_compra), precio_venta: String(p.precio_venta),
        stock_unidades: p.stock_unidades, unidades_por_caja: p.unidades_por_caja,
      })),
    });
  }
  return null;
}

function handleProductos(method: string, path: string, body: any) {
  const s = getState();

  if (method === 'GET' && path === '/productos') {
    return ok(activeProductos(s).map(toProductoApi));
  }
  if (method === 'GET' && path === '/productos/disponibles') {
    return ok(activeProductos(s).filter(p => p.stock_unidades > 0).map(toProductoApi));
  }
  if (method === 'GET' && path === '/productos/criticos') {
    return ok(activeProductos(s).filter(p => p.stock_unidades <= 5).map(toProductoApi));
  }
  if (method === 'GET' && path === '/productos/contadores') {
    const prods = activeProductos(s);
    const cats = new Set(prods.map(p => p.categoria));
    return ok({
      total_productos: prods.length,
      total_categorias: cats.size,
      stock_bajo: prods.filter(p => p.stock_unidades <= 5).length,
      valor_total_inventario: prods.reduce((sum, p) => sum + p.precio_compra * p.stock_unidades, 0),
    });
  }
  if (method === 'POST' && path === '/productos') {
    const np: DemoProducto = {
      id: s.nextIds.producto++,
      nombre: body.nombre,
      categoria: body.categoria,
      precio_compra: Number(body.precio_compra),
      precio_venta: Number(body.precio_venta),
      stock_unidades: Number(body.stock_unidades),
      unidades_por_caja: Number(body.unidades_por_caja),
    };
    s.productos.push(np);
    persist();
    return ok(toProductoApi(np));
  }
  if (method === 'PUT' && path.match(/^\/productos\/\d+$/)) {
    const id = extractId(path);
    const prod = s.productos.find(p => p.id === id && !p.deleted_at);
    if (!prod) return err(404, 'Producto no encontrado');
    if (body.nombre !== undefined) prod.nombre = body.nombre;
    if (body.categoria !== undefined) prod.categoria = body.categoria;
    if (body.precio_compra !== undefined) prod.precio_compra = Number(body.precio_compra);
    if (body.precio_venta !== undefined) prod.precio_venta = Number(body.precio_venta);
    if (body.stock_unidades !== undefined) prod.stock_unidades = Number(body.stock_unidades);
    if (body.unidades_por_caja !== undefined) prod.unidades_por_caja = Number(body.unidades_por_caja);
    persist();
    return ok(toProductoApi(prod));
  }
  if (method === 'DELETE' && path.match(/^\/productos\/\d+$/)) {
    const id = extractId(path);
    const prod = s.productos.find(p => p.id === id && !p.deleted_at);
    if (!prod) return err(404, 'Producto no encontrado');
    prod.deleted_at = new Date().toISOString();
    persist();
    return ok({ message: 'Producto eliminado' });
  }
  return null;
}

function handleVentas(method: string, path: string, body: any) {
  const s = getState();

  if (method === 'GET' && path === '/ventas') {
    return ok(s.ventas.map(toVentaApi).sort((a: any, b: any) => b.id - a.id));
  }
  if (method === 'POST' && path === '/ventas') {
    const items: any[] = body?.ventas || [];
    const created: any[] = [];
    for (const item of items) {
      const prod = s.productos.find(p => p.id === item.producto_id && !p.deleted_at);
      if (!prod) return err(400, `Producto ${item.producto_id} no encontrado`);
      const unidades = item.tipo === 'caja' ? item.cantidad * prod.unidades_por_caja : item.cantidad;
      if (prod.stock_unidades < unidades) return err(400, `Stock insuficiente para ${prod.nombre}`);
      prod.stock_unidades -= unidades;
      const total = item.tipo === 'caja'
        ? prod.precio_venta * item.cantidad * prod.unidades_por_caja
        : prod.precio_venta * item.cantidad;
      const venta: DemoVenta = {
        id: s.nextIds.venta++,
        producto_id: prod.id,
        producto_nombre: prod.nombre,
        tipo: item.tipo,
        cantidad: item.cantidad,
        total,
        fecha: today(),
      };
      s.ventas.push(venta);
      created.push(toVentaApi(venta));
    }
    persist();
    return ok(created);
  }
  if (method === 'DELETE' && path.match(/^\/ventas\/\d+$/)) {
    const id = extractId(path);
    const idx = s.ventas.findIndex(v => v.id === id);
    if (idx === -1) return err(404, 'Venta no encontrada');
    const venta = s.ventas[idx];
    const prod = s.productos.find(p => p.id === venta.producto_id);
    const unidades = venta.tipo === 'caja' && prod
      ? venta.cantidad * prod.unidades_por_caja
      : venta.cantidad;
    if (prod) prod.stock_unidades += unidades;
    s.ventas.splice(idx, 1);
    const eliminada: DemoVentaEliminada = {
      id: s.nextIds.eliminada++,
      venta_original_id: venta.id,
      producto_id: venta.producto_id,
      producto_nombre: venta.producto_nombre,
      tipo: venta.tipo,
      cantidad: venta.cantidad,
      total: venta.total,
      fecha_venta_original: venta.fecha,
      unidades_devueltas: unidades,
      eliminado_por: { id: 1, nombre: 'Admin Demo' },
      motivo: body?.motivo || 'Eliminada desde demo',
      created_at: new Date().toISOString(),
    };
    s.ventasEliminadas.push(eliminada);
    persist();
    return ok({ message: 'Venta eliminada', eliminada });
  }
  return null;
}

function handleGastos(method: string, path: string, body: any) {
  const s = getState();

  if (method === 'GET' && path === '/gastos') {
    return ok(s.gastos.map(toGastoApi));
  }
  if (method === 'POST' && path === '/gastos') {
    const ng: DemoGasto = {
      id: s.nextIds.gasto++,
      concepto: body.concepto,
      monto: Number(body.monto),
      fecha: today(),
    };
    s.gastos.push(ng);
    persist();
    return ok(toGastoApi(ng));
  }
  if (method === 'DELETE' && path.match(/^\/gastos\/\d+$/)) {
    const id = extractId(path);
    const idx = s.gastos.findIndex(g => g.id === id);
    if (idx === -1) return err(404, 'Gasto no encontrado');
    s.gastos.splice(idx, 1);
    persist();
    return ok({ message: 'Gasto eliminado' });
  }
  return null;
}

function handleCaja(method: string, path: string, body: any, params: URLSearchParams) {
  const s = getState();

  if (method === 'GET' && path === '/caja/resumen') {
    const fecha = params.get('fecha') || today();
    const ventasDia = s.ventas.filter(v => v.fecha === fecha);
    const gastosDia = s.gastos.filter(g => g.fecha === fecha);
    const totalVentas = ventasDia.reduce((sum, v) => sum + v.total, 0);
    const totalGastos = gastosDia.reduce((sum, g) => sum + g.monto, 0);

    let costoTotal = 0;
    for (const v of ventasDia) {
      const prod = s.productos.find(p => p.id === v.producto_id);
      if (prod) {
        const unidades = v.tipo === 'caja' ? v.cantidad * prod.unidades_por_caja : v.cantidad;
        costoTotal += prod.precio_compra * unidades;
      }
    }

    return ok({
      ventas: ventasDia.map(toVentaApi),
      gastos: gastosDia.map(toGastoApi),
      total_ventas: totalVentas,
      total_gastos: totalGastos,
      caja_actual: s.cajaBase + totalVentas - totalGastos,
      ganancia_neta: totalVentas - costoTotal - totalGastos,
      caja_base: s.cajaBase,
    });
  }
  if (method === 'POST' && path === '/caja/editarBase') {
    s.cajaBase = Number(body.base);
    persist();
    return ok({ message: 'Base de caja actualizada', caja_base: s.cajaBase });
  }
  return null;
}

function handleUsuarios(method: string, path: string, body: any) {
  const s = getState();

  if (method === 'GET' && path === '/usuarios') {
    return ok(s.usuarios.map(u => ({ id: u.id, nombre: u.nombre, cedula: u.cedula, usuario: u.usuario, role: u.role })));
  }
  if (method === 'POST' && path === '/usuarios') {
    const nu: DemoUsuario = {
      id: s.nextIds.usuario++,
      nombre: body.nombre,
      cedula: body.cedula,
      usuario: body.usuario,
      contrasena: body.contrasena,
      role: body.role,
    };
    s.usuarios.push(nu);
    persist();
    return ok({ id: nu.id, nombre: nu.nombre, cedula: nu.cedula, usuario: nu.usuario, role: nu.role });
  }
  if (method === 'PUT' && path.match(/^\/usuarios\/\d+$/)) {
    const id = extractId(path);
    const user = s.usuarios.find(u => u.id === id);
    if (!user) return err(404, 'Usuario no encontrado');
    if (body.nombre !== undefined) user.nombre = body.nombre;
    if (body.cedula !== undefined) user.cedula = body.cedula;
    if (body.usuario !== undefined) user.usuario = body.usuario;
    if (body.contrasena !== undefined) user.contrasena = body.contrasena;
    if (body.role !== undefined) user.role = body.role;
    persist();
    return ok({ id: user.id, nombre: user.nombre, cedula: user.cedula, usuario: user.usuario, role: user.role });
  }
  if (method === 'DELETE' && path.match(/^\/usuarios\/\d+$/)) {
    const id = extractId(path);
    const idx = s.usuarios.findIndex(u => u.id === id);
    if (idx === -1) return err(404, 'Usuario no encontrado');
    s.usuarios.splice(idx, 1);
    persist();
    return ok({ message: 'Usuario eliminado' });
  }
  return null;
}

function handleVentasEliminadas(method: string, path: string, params: URLSearchParams) {
  if (method === 'GET' && path === '/ventas-eliminadas') {
    const s = getState();
    const fecha = params.get('fecha') || today();
    const filtered = s.ventasEliminadas.filter(ve => ve.fecha_venta_original === fecha);
    return ok(filtered);
  }
  return null;
}

/* ---- API format helpers ---- */

function toProductoApi(p: DemoProducto) {
  return {
    id: p.id, nombre: p.nombre, categoria: p.categoria,
    precio_compra: String(p.precio_compra),
    precio_venta: String(p.precio_venta),
    stock_unidades: p.stock_unidades,
    unidades_por_caja: p.unidades_por_caja,
  };
}

function toVentaApi(v: DemoVenta) {
  return {
    id: v.id, producto_id: v.producto_id, producto_nombre: v.producto_nombre,
    tipo: v.tipo, cantidad: v.cantidad, total: String(v.total), fecha: v.fecha,
  };
}

function toGastoApi(g: DemoGasto) {
  return { id: g.id, concepto: g.concepto, monto: String(g.monto), fecha: g.fecha };
}

/* ------------------------------------------------------------------ */
/*  The interceptor                                                   */
/* ------------------------------------------------------------------ */

export const demoInterceptor: HttpInterceptorFn = (req, next) => {
  if (!environment.demo) return next(req);

  const url = new URL(req.url, window.location.origin);
  const apiPrefix = environment.apiUrl;

  // Only intercept API calls
  if (!url.pathname.startsWith(apiPrefix)) return next(req);

  const path = url.pathname.slice(apiPrefix.length);
  const method = req.method.toUpperCase();
  const body = req.body as any;
  const params = url.searchParams;

  let response =
    handleAuth(method, path, body) ??
    handleDashboard(method, path) ??
    handleProductos(method, path, body) ??
    handleVentas(method, path, body) ??
    handleGastos(method, path, body) ??
    handleCaja(method, path, body, params) ??
    handleUsuarios(method, path, body) ??
    handleVentasEliminadas(method, path, params);

  if (response) return response;

  // Fallback: pass through (shouldn't happen in demo)
  console.warn(`[Demo] Unhandled: ${method} ${path}`);
  return next(req);
};
