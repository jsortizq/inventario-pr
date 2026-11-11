import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InventarioService, VentaDiaria, VentaEliminada } from '../../services/inventario.service';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-eliminar-ventas',
  imports: [FormsModule],
  templateUrl: './eliminar-ventas.component.html',
})
export class EliminarVentasComponent {
  inv = inject(InventarioService);
  i18n = inject(I18nService);

  pestanaActiva = signal<'eliminar' | 'historial'>('eliminar');
  fechaFiltro = signal(new Date().toISOString().split('T')[0]);
  fechaHistorial = signal('');
  busqueda = signal('');

  ventaSeleccionada = signal<VentaDiaria | null>(null);
  motivo = signal('');
  showConfirmacion = signal(false);

  errorMsg = signal('');
  successMsg = signal('');

  constructor() {
    this.cargarDatos();
  }

  cargarDatos() {
    this.inv.cargarVentas().subscribe({
      error: (e) => this.errorMsg.set(e.error?.message || 'Error al cargar ventas'),
    });
    this.inv.cargarProductos().subscribe();
    this.inv.cargarVentasEliminadas().subscribe({
      error: (e) => this.errorMsg.set(e.error?.message || 'Error al cargar historial'),
    });
  }

  get ventasFiltradas(): VentaDiaria[] {
    const fecha = this.fechaFiltro();
    const buscar = this.busqueda().toLowerCase().trim();
    let resultado = fecha ? this.inv.ventas().filter(v => v.fecha.startsWith(fecha)) : this.inv.ventas();
    if (buscar) {
      resultado = resultado.filter(v => v.productoNombre.toLowerCase().includes(buscar));
    }
    return resultado;
  }

  get historialFiltrado(): VentaEliminada[] {
    const fecha = this.fechaHistorial();
    const buscar = this.busqueda().toLowerCase().trim();
    let resultado = fecha ? this.inv.ventasEliminadas().filter(v => v.createdAt.startsWith(fecha)) : this.inv.ventasEliminadas();
    if (buscar) {
      resultado = resultado.filter(v => v.productoNombre.toLowerCase().includes(buscar));
    }
    return resultado;
  }

  get totalVentasFiltradas() {
    return this.ventasFiltradas.reduce((s, v) => s + v.total, 0);
  }

  seleccionarVenta(venta: VentaDiaria) {
    this.ventaSeleccionada.set(venta);
    this.motivo.set('');
    this.showConfirmacion.set(true);
    this.errorMsg.set('');
  }

  cancelar() {
    this.showConfirmacion.set(false);
    this.ventaSeleccionada.set(null);
    this.motivo.set('');
  }

  confirmarEliminacion() {
    const venta = this.ventaSeleccionada();
    if (!venta || !this.motivo()) return;

    this.errorMsg.set('');
    this.successMsg.set('');

    this.inv.eliminarVenta(venta.id, this.motivo()).subscribe({
      next: (res) => {
        this.successMsg.set(`Venta eliminada. ${res.unidades_devueltas} unidades devueltas al inventario.`);
        this.cancelar();
        this.inv.cargarVentasEliminadas().subscribe();
        setTimeout(() => this.successMsg.set(''), 4000);
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'Error al eliminar la venta');
        setTimeout(() => this.errorMsg.set(''), 5000);
      },
    });
  }

  cargarHistorial() {
    this.inv.cargarVentasEliminadas(this.fechaHistorial() || undefined).subscribe({
      error: (e) => this.errorMsg.set(e.error?.message || 'Error al cargar historial'),
    });
  }

  cambiarPestana(tab: 'eliminar' | 'historial') {
    this.pestanaActiva.set(tab);
    if (tab === 'historial') {
      this.cargarHistorial();
    }
  }
}
