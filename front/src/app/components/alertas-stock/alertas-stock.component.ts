import { Component, inject, signal } from '@angular/core';
import { InventarioService } from '../../services/inventario.service';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-alertas-stock',
  templateUrl: './alertas-stock.component.html',
})
export class AlertasStockComponent {
  inv = inject(InventarioService);
  i18n = inject(I18nService);
  errorMsg = signal('');

  constructor() {
    this.inv.cargarProductos().subscribe({
      error: (e) => this.errorMsg.set(e.error?.message || 'Error al cargar productos'),
    });
  }

  get criticos() { return this.inv.productosCriticos(); }
  get totalProductos() { return this.inv.productos().length; }
  get pctCritico() { return Math.round((this.criticos.length / this.totalProductos) * 100); }
}
