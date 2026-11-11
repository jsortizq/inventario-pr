import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InventarioService, VentaDiaria } from '../../services/inventario.service';
import { I18nService } from '../../i18n/i18n.service';

interface VentaPendiente {
  productoId: number;
  productoNombre: string;
  tipo: 'unidad' | 'caja';
  cantidad: number;
  totalUnidades: number;
  total: number;
}

@Component({
  selector: 'app-registro-ventas',
  imports: [FormsModule],
  templateUrl: './registro-ventas.component.html',
})
export class RegistroVentasComponent {
  inv = inject(InventarioService);
  i18n = inject(I18nService);

  productoId = 0;
  tipoVenta: 'unidad' | 'caja' = 'unidad';
  cantidad = 1;
  cajas = 0;

  ventasPendientes = signal<VentaPendiente[]>([]);

  nuevoGastoConcepto = '';
  nuevoGastoMonto = 0;
  showGastoForm = false;

  errorMsg = signal('');
  successMsg = signal('');

  constructor() {
    this.inv.cargarProductos().subscribe({ error: (e) => this.errorMsg.set(e.error?.message || 'Error al cargar productos') });
    this.inv.cargarVentas().subscribe({ error: (e) => this.errorMsg.set(e.error?.message || 'Error al cargar ventas') });
    this.inv.cargarGastos().subscribe({ error: (e) => this.errorMsg.set(e.error?.message || 'Error al cargar gastos') });
  }

  get productosDisponibles() {
    return this.inv.productos().filter(p => p.stockUnidades > 0);
  }

  get ventasHoy() {
    const hoy = new Date().toISOString().split('T')[0];
    return this.inv.ventas().filter(v => v.fecha.startsWith(hoy));
  }

  get ventasVisibles(): (VentaDiaria | VentaPendiente)[] {
    return [...this.ventasPendientes(), ...this.ventasHoy];
  }

  get totalVisible() {
    const dePendientes = this.ventasPendientes().reduce((s, v) => s + v.total, 0);
    const deRegistradas = this.ventasHoy.reduce((s, v) => s + v.total, 0);
    return dePendientes + deRegistradas;
  }

  get unidadesPendientes() {
    return this.ventasPendientes().reduce((s, v) => s + v.totalUnidades, 0);
  }

  get totalPendiente() {
    return this.ventasPendientes().reduce((s, v) => s + v.total, 0);
  }

  get unidadesCalculadas(): number {
    if (this.tipoVenta !== 'caja' || !this.productoId || !this.cajas) return 0;
    const p = this.inv.productos().find(x => x.id === this.productoId);
    return p ? this.cajas * p.unidadesPorCaja : 0;
  }

  incluirVenta() {
    if (!this.productoId) return;
    const p = this.inv.productos().find(x => x.id === this.productoId);
    if (!p) return;

    if (this.tipoVenta === 'caja') {
      if (!this.cajas || this.cajas <= 0) return;
      const totalUnidades = this.cajas * p.unidadesPorCaja;
      const total = this.cajas * p.precioVenta * p.unidadesPorCaja;
      this.ventasPendientes.update(arr => [...arr, {
        productoId: p.id,
        productoNombre: p.nombre,
        tipo: 'caja',
        cantidad: this.cajas,
        totalUnidades,
        total,
      }]);
      this.cajas = 0;
    } else {
      if (this.cantidad <= 0) return;
      const total = this.cantidad * p.precioVenta;
      this.ventasPendientes.update(arr => [...arr, {
        productoId: p.id,
        productoNombre: p.nombre,
        tipo: 'unidad',
        cantidad: this.cantidad,
        totalUnidades: this.cantidad,
        total,
      }]);
      this.cantidad = 1;
    }

    this.productoId = 0;
    this.tipoVenta = 'unidad';
  }

  guardarVentasDia() {
    const pendientes = this.ventasPendientes();
    if (pendientes.length === 0) return;
    this.errorMsg.set('');
    this.successMsg.set('');

    const payload = pendientes.map(v => ({
      producto_id: v.productoId,
      tipo: v.tipo,
      cantidad: v.cantidad,
    }));

    this.inv.registrarVenta(payload).subscribe({
      next: () => {
        this.ventasPendientes.set([]);
        this.successMsg.set('Ventas registradas correctamente');
        setTimeout(() => this.successMsg.set(''), 3000);
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'Error al registrar ventas');
        setTimeout(() => this.errorMsg.set(''), 5000);
      },
    });
  }

  get hoy() { return new Date().toISOString().split('T')[0]; }
  get gastosHoy() { return this.inv.gastos().filter(g => g.fecha.startsWith(this.hoy)); }
  get totalGastosHoy() { return this.gastosHoy.reduce((s, g) => s + g.monto, 0); }
  get totalVentasHoy() { return this.inv.ventas().filter(v => v.fecha.startsWith(this.hoy)).reduce((s, v) => s + v.total, 0); }
  get cajaActual() { return this.inv.cajaBase() + this.totalVentasHoy - this.totalGastosHoy; }

  agregarGasto() {
    if (!this.nuevoGastoConcepto || this.nuevoGastoMonto <= 0) return;
    this.inv.agregarGasto({
      concepto: this.nuevoGastoConcepto,
      monto: this.nuevoGastoMonto,
    }).subscribe({
      next: () => {
        this.nuevoGastoConcepto = '';
        this.nuevoGastoMonto = 0;
        this.showGastoForm = false;
        this.successMsg.set('Gasto registrado correctamente');
        setTimeout(() => this.successMsg.set(''), 3000);
      },
      error: (e) => {
        this.errorMsg.set(e.error?.message || 'Error al registrar gasto');
        setTimeout(() => this.errorMsg.set(''), 5000);
      },
    });
  }
}
