import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';

export interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  precioCompra: number;
  precioVenta: number;
  stockUnidades: number;
  unidadesPorCaja: number;
}

export interface VentaDiaria {
  id: number;
  productoId: number;
  productoNombre: string;
  tipo: 'unidad' | 'caja';
  cantidad: number;
  total: number;
  fecha: string;
}

export interface Gasto {
  id: number;
  concepto: string;
  monto: number;
  fecha: string;
}

export interface DashboardResumen {
  ventas_hoy: number;
  gastos_hoy: number;
  caja_actual: number;
  ganancia_neta: number;
  productos_criticos: ProductoApi[];
}

export interface CajaResumen {
  ventas: VentaApi[];
  gastos: GastoApi[];
  total_ventas: number;
  total_gastos: number;
  caja_actual: number;
  ganancia_neta: number;
  caja_base: number;
}

interface ProductoApi {
  id: number;
  nombre: string;
  categoria: string;
  precio_compra: string;
  precio_venta: string;
  stock_unidades: number;
  unidades_por_caja: number;
}

interface VentaApi {
  id: number;
  producto_id: number;
  producto_nombre: string;
  tipo: string;
  cantidad: number;
  total: string;
  fecha: string;
}

interface GastoApi {
  id: number;
  concepto: string;
  monto: string;
  fecha: string;
}

export interface VentaEliminada {
  id: number;
  ventaOriginalId: number | null;
  productoId: number;
  productoNombre: string;
  tipo: 'unidad' | 'caja';
  cantidad: number;
  total: number;
  fechaVentaOriginal: string;
  unidadesDevueltas: number;
  eliminadoPor: number;
  motivo: string;
  eliminadoPorNombre?: string;
  createdAt: string;
}

interface VentaEliminadaApi {
  id: number;
  venta_original_id: number | null;
  producto_id: number;
  producto_nombre: string;
  tipo: string;
  cantidad: number;
  total: string;
  fecha_venta_original: string;
  unidades_devueltas: number;
  eliminado_por: { id: number; nombre: string } | number;
  motivo: string;
  created_at: string;
}

function toVentaEliminada(a: VentaEliminadaApi): VentaEliminada {
  const eliminadoPorObj = typeof a.eliminado_por === 'object' ? a.eliminado_por : null;
  return {
    id: a.id,
    ventaOriginalId: a.venta_original_id,
    productoId: a.producto_id,
    productoNombre: a.producto_nombre,
    tipo: a.tipo as 'unidad' | 'caja',
    cantidad: a.cantidad,
    total: Number(a.total),
    fechaVentaOriginal: a.fecha_venta_original,
    unidadesDevueltas: a.unidades_devueltas,
    eliminadoPor: eliminadoPorObj?.id ?? (a.eliminado_por as number),
    motivo: a.motivo,
    eliminadoPorNombre: eliminadoPorObj?.nombre,
    createdAt: a.created_at,
  };
}

function toProducto(a: ProductoApi): Producto {
  return {
    id: a.id,
    nombre: a.nombre,
    categoria: a.categoria,
    precioCompra: Number(a.precio_compra),
    precioVenta: Number(a.precio_venta),
    stockUnidades: a.stock_unidades,
    unidadesPorCaja: a.unidades_por_caja,
  };
}

function toVenta(a: VentaApi): VentaDiaria {
  return {
    id: a.id,
    productoId: a.producto_id,
    productoNombre: a.producto_nombre,
    tipo: a.tipo as 'unidad' | 'caja',
    cantidad: a.cantidad,
    total: Number(a.total),
    fecha: a.fecha,
  };
}

function toGasto(a: GastoApi): Gasto {
  return {
    id: a.id,
    concepto: a.concepto,
    monto: Number(a.monto),
    fecha: a.fecha,
  };
}

@Injectable({ providedIn: 'root' })
export class InventarioService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  productos = signal<Producto[]>([]);
  ventas = signal<VentaDiaria[]>([]);
  gastos = signal<Gasto[]>([]);
  ventasEliminadas = signal<VentaEliminada[]>([]);

  cajaBase = signal(0);
  cajaId = signal<number | null>(null);
  totalVentas = signal(0);
  totalGastos = signal(0);
  cajaActual = signal(0);
  gananciaNeta = signal(0);

  cargarProductos(): Observable<ProductoApi[]> {
    return this.http.get<ProductoApi[]>(`${this.apiUrl}/productos`).pipe(
      tap(data => this.productos.set(data.map(toProducto)))
    );
  }

  cargarVentas(): Observable<VentaApi[]> {
    return this.http.get<VentaApi[]>(`${this.apiUrl}/ventas`).pipe(
      tap(data => this.ventas.set(data.map(toVenta)))
    );
  }

  cargarGastos(): Observable<GastoApi[]> {
    return this.http.get<GastoApi[]>(`${this.apiUrl}/gastos`).pipe(
      tap(data => this.gastos.set(data.map(toGasto)))
    );
  }

  cargarDashboardResumen(): Observable<DashboardResumen> {
    return this.http.get<DashboardResumen>(`${this.apiUrl}/dashboard/resumen`);
  }

  cargarCajaResumen(fecha?: string): Observable<CajaResumen> {
    let httpParams = new HttpParams();
    if (fecha) {
      httpParams = httpParams.set('fecha', fecha);
    }
    return this.http.get<CajaResumen>(`${this.apiUrl}/caja/resumen`, { params: httpParams }).pipe(
      tap(data => {
        this.ventas.set(data.ventas.map(toVenta));
        this.gastos.set(data.gastos.map(toGasto));
        this.totalVentas.set(data.total_ventas);
        this.totalGastos.set(data.total_gastos);
        this.cajaActual.set(data.caja_actual);
        this.gananciaNeta.set(data.ganancia_neta);
        this.cajaBase.set(data.caja_base);
      })
    );
  }

  cargarCaja(fecha?: string): Observable<CajaResumen> {
    let httpParams = new HttpParams();
    if (fecha) {
      httpParams = httpParams.set('fecha', fecha);
    }
    return this.http.get<CajaResumen>(`${this.apiUrl}/caja/resumen`, { params: httpParams }).pipe(
      tap(data => {
        this.cajaBase.set(data.caja_base ?? 0);
      })
    );
  }

  actualizarCajaBase(base: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/caja/editarBase`, { base });
  }

  cargarProductosCriticos(): Observable<ProductoApi[]> {
    return this.http.get<ProductoApi[]>(`${this.apiUrl}/productos/criticos`);
  }

  cargarContadores(): Observable<any> {
    return this.http.get(`${this.apiUrl}/productos/contadores`);
  }

  agregarProducto(p: Omit<Producto, 'id'>): Observable<ProductoApi> {
    return this.http.post<ProductoApi>(`${this.apiUrl}/productos`, {
      nombre: p.nombre,
      categoria: p.categoria,
      precio_compra: p.precioCompra,
      precio_venta: p.precioVenta,
      stock_unidades: p.stockUnidades,
      unidades_por_caja: p.unidadesPorCaja,
    }).pipe(tap(() => this.cargarProductos().subscribe()));
  }

  actualizarProducto(id: number, p: Partial<Producto>): Observable<ProductoApi> {
    const body: any = {};
    if (p.nombre !== undefined) body.nombre = p.nombre;
    if (p.categoria !== undefined) body.categoria = p.categoria;
    if (p.precioCompra !== undefined) body.precio_compra = p.precioCompra;
    if (p.precioVenta !== undefined) body.precio_venta = p.precioVenta;
    if (p.stockUnidades !== undefined) body.stock_unidades = p.stockUnidades;
    if (p.unidadesPorCaja !== undefined) body.unidades_por_caja = p.unidadesPorCaja;
    return this.http.put<ProductoApi>(`${this.apiUrl}/productos/${id}`, body).pipe(
      tap(() => this.cargarProductos().subscribe())
    );
  }

  eliminarProducto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/productos/${id}`).pipe(
      tap(() => this.cargarProductos().subscribe())
    );
  }

  registrarVenta(ventas: { producto_id: number; tipo: string; cantidad: number }[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/ventas`, { ventas }).pipe(
      tap(() => {
        this.cargarVentas().subscribe();
        this.cargarProductos().subscribe();
      })
    );
  }

  agregarGasto(g: { concepto: string; monto: number }): Observable<GastoApi> {
    return this.http.post<GastoApi>(`${this.apiUrl}/gastos`, {
      concepto: g.concepto,
      monto: g.monto,
    }).pipe(tap(() => this.cargarGastos().subscribe()));
  }

  eliminarGasto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/gastos/${id}`).pipe(
      tap(() => this.cargarGastos().subscribe())
    );
  }

  eliminarVenta(ventaId: number, motivo: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/ventas/${ventaId}`, { body: { motivo } }).pipe(
      tap(() => {
        this.cargarVentas().subscribe();
        this.cargarProductos().subscribe();
      })
    );
  }

  cargarVentasEliminadas(fecha?: string): Observable<VentaEliminada[]> {
    let httpParams = new HttpParams();
    if (fecha) {
      httpParams = httpParams.set('fecha', fecha);
    }
    return this.http.get<VentaEliminadaApi[]>(`${this.apiUrl}/ventas-eliminadas`, { params: httpParams }).pipe(
      map(data => data.map(toVentaEliminada)),
      tap(data => this.ventasEliminadas.set(data))
    );
  }

  productosCriticos = () => this.productos()
    .filter(p => p.stockUnidades <= 5)
    .sort((a, b) => a.stockUnidades - b.stockUnidades);
}
