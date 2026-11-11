import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InventarioService } from '../../services/inventario.service';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-caja-diaria',
  imports: [FormsModule],
  templateUrl: './caja-diaria.component.html',
})
export class CajaDiariaComponent {
  inv = inject(InventarioService);
  i18n = inject(I18nService);

  nuevoGastoConcepto = '';
  nuevoGastoMonto = 0;
  showGastoForm = false;
  errorMsg = signal('');
  successMsg = signal('');

  fechaSeleccionada = signal(this.hoyISO);
  editandoBase = false;
  baseTemporal = 0;

  constructor() {
    this.cargarDatos(this.hoyISO);
  }

  get hoyISO() { return new Date().toISOString().split('T')[0]; }

  get ventasFiltradas() {
    return this.inv.ventas();
  }

  get gastosFiltrados() {
    return this.inv.gastos();
  }

  get totalVentas() { return this.inv.totalVentas(); }
  get totalGastos() { return this.inv.totalGastos(); }
  get cajaActual() { return this.inv.cajaActual(); }

  get gananciaNeta() {
    return this.inv.gananciaNeta();
  }

  get nombreDia(): string {
    const f = this.fechaSeleccionada();
    if (f === this.hoyISO) return this.i18n.t('common.today');
    const d = new Date(f + 'T12:00:00');
    const locale = this.i18n.lang() === 'en' ? 'en-US' : 'es-ES';
    return d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  cargarDatos(fecha: string) {
    this.inv.cargarCajaResumen(fecha).subscribe({
      error: (e) => this.errorMsg.set(e.error?.message || 'Error al cargar datos de caja'),
    });
  }

  cambiarFecha(event: Event) {
    const input = event.target as HTMLInputElement;
    this.fechaSeleccionada.set(input.value);
    this.cargarDatos(input.value);
  }

  irHoy() {
    this.fechaSeleccionada.set(this.hoyISO);
    this.cargarDatos(this.hoyISO);
  }

  diasAnteriores() {
    const d = new Date(this.fechaSeleccionada() + 'T12:00:00');
    d.setDate(d.getDate() - 1);
    const nueva = d.toISOString().split('T')[0];
    this.fechaSeleccionada.set(nueva);
    this.cargarDatos(nueva);
  }

  diasSiguientes() {
    const d = new Date(this.fechaSeleccionada() + 'T12:00:00');
    d.setDate(d.getDate() + 1);
    const nueva = d.toISOString().split('T')[0];
    if (nueva <= this.hoyISO) {
      this.fechaSeleccionada.set(nueva);
      this.cargarDatos(nueva);
    }
  }

  iniciarEditarBase() {
    this.baseTemporal = this.inv.cajaBase();
    this.editandoBase = true;
  }

  guardarBase() {
    if (this.baseTemporal >= 0) {
      this.inv.actualizarCajaBase(this.baseTemporal).subscribe({
        next: () => {
          this.inv.cargarCajaResumen(this.fechaSeleccionada()).subscribe();
          this.editandoBase = false;
          this.successMsg.set('Base actualizada');
          setTimeout(() => this.successMsg.set(''), 3000);
        },
        error: (e) => {
          this.errorMsg.set(e.error?.message || 'Error al actualizar base');
          setTimeout(() => this.errorMsg.set(''), 5000);
        },
      });
    } else {
      this.editandoBase = false;
    }
  }

  cancelarEditarBase() {
    this.editandoBase = false;
  }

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
        this.successMsg.set('Gasto registrado');
        setTimeout(() => this.successMsg.set(''), 3000);
      },
      error: (e) => {
        this.errorMsg.set(e.error?.message || 'Error al registrar gasto');
        setTimeout(() => this.errorMsg.set(''), 5000);
      },
    });
  }
}
