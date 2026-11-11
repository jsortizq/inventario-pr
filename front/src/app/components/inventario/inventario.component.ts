import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InventarioService, Producto } from '../../services/inventario.service';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-inventario',
  imports: [FormsModule],
  templateUrl: './inventario.component.html',
})
export class InventarioComponent {
  inv = inject(InventarioService);
  i18n = inject(I18nService);

  modalAbierto = false;
  editandoId: number | null = null;
  confirmarEliminar: number | null = null;

  busqueda = signal('');
  filtroCategoria = signal('');

  tipoStock: 'unidad' | 'caja' = 'unidad';
  cajas = 0;
  unidadesPorCaja = 0;

  errorMsg = '';
  successMsg = '';

  form: Producto = {
    id: 0,
    nombre: '',
    categoria: '',
    precioCompra: 0,
    precioVenta: 0,
    stockUnidades: 0,
    unidadesPorCaja: 12,
  };

  categorias = ['Cerveza', 'Snack', 'Suelto', 'Aseo'];

  productosFiltrados = computed(() => {
    const buscar = this.busqueda().toLowerCase().trim();
    const categoria = this.filtroCategoria();
    return this.inv.productos().filter(p => {
      const matchBusqueda = !buscar || p.nombre.toLowerCase().includes(buscar) || p.categoria.toLowerCase().includes(buscar);
      const matchCategoria = !categoria || p.categoria === categoria;
      return matchBusqueda && matchCategoria;
    });
  });

  totalProductos = computed(() => this.inv.productos().length);
  totalCategorias = computed(() => new Set(this.inv.productos().map(p => p.categoria)).size);
  stockBajo = computed(() => this.inv.productosCriticos().length);
  valorTotal = computed(() => this.inv.productos().reduce((s, p) => s + p.precioCompra * p.stockUnidades, 0));

  constructor() {
    this.inv.cargarProductos().subscribe({
      error: (e) => this.errorMsg = e.error?.message || 'Error al cargar productos',
    });
  }

  abrirModal(producto?: Producto) {
    this.errorMsg = '';
    this.successMsg = '';
    if (producto) {
      this.editandoId = producto.id;
      this.form = { ...producto };
      this.tipoStock = 'unidad';
      this.cajas = 0;
      this.unidadesPorCaja = 0;
    } else {
      this.editandoId = null;
      this.form = { id: 0, nombre: '', categoria: '', precioCompra: 0, precioVenta: 0, stockUnidades: 0, unidadesPorCaja: 12 };
      this.tipoStock = 'unidad';
      this.cajas = 0;
      this.unidadesPorCaja = 0;
    }
    this.modalAbierto = true;
  }

  cerrarModal() {
    this.modalAbierto = false;
    this.editandoId = null;
    this.errorMsg = '';
    this.successMsg = '';
  }

  cambiarTipo(tipo: 'unidad' | 'caja') {
    this.tipoStock = tipo;
    this.cajas = 0;
    this.unidadesPorCaja = 0;
  }

  calcularStock() {
    if (this.tipoStock === 'caja') {
      this.form.stockUnidades = (this.cajas || 0) * (this.unidadesPorCaja || 0);
    }
  }

  guardar() {
    if (!this.form.nombre || !this.form.categoria || this.form.precioVenta <= 0) return;
    this.errorMsg = '';
    if (this.editandoId !== null) {
      this.inv.actualizarProducto(this.editandoId, this.form).subscribe({
        next: () => this.cerrarModal(),
        error: (e) => this.errorMsg = e.error?.message || 'Error al actualizar producto',
      });
    } else {
      this.inv.agregarProducto(this.form).subscribe({
        next: () => this.cerrarModal(),
        error: (e) => this.errorMsg = e.error?.message || 'Error al crear producto',
      });
    }
  }

  confirmarEliminarProducto(id: number) {
    this.confirmarEliminar = id;
  }

  ejecutarEliminar() {
    if (this.confirmarEliminar !== null) {
      this.inv.eliminarProducto(this.confirmarEliminar).subscribe({
        next: () => this.confirmarEliminar = null,
        error: (e) => {
          this.errorMsg = e.error?.message || 'Error al eliminar producto';
          this.confirmarEliminar = null;
        },
      });
    }
  }

  cancelarEliminar() {
    this.confirmarEliminar = null;
  }

  limpiarFiltros() {
    this.busqueda.set('');
    this.filtroCategoria.set('');
  }
}
