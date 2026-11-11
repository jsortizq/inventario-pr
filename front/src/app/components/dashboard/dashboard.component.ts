import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { AuthService } from '../../services/auth.service';
import { InventarioService, Producto } from '../../services/inventario.service';
import { I18nService } from '../../i18n/i18n.service';
import { interval, Subscription, forkJoin } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  imports: [BaseChartDirective],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit, OnDestroy {
  auth = inject(AuthService);
  inv = inject(InventarioService);
  i18n = inject(I18nService);

  gananciaNeta = signal(0);
  cajaActual = signal(0);
  totalVentas = signal(0);
  totalGastos = signal(0);
  alertasStock = signal<Producto[]>([]);
  periodo = signal<7 | 30>(7);

  private refresco?: Subscription;

  lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [],
  };

  lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: { display: true, position: 'top', labels: { boxWidth: 12, usePointStyle: true, padding: 16 } },
      tooltip: {
        backgroundColor: '#0D1322',
        titleColor: '#fff',
        bodyColor: '#cbd5e1',
        borderColor: '#1E293B',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: $${Number(ctx.parsed.y).toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#94a3b8', font: { size: 11 } },
      },
      y: {
        grid: { color: '#1E293B' },
        ticks: {
          color: '#94a3b8',
          font: { size: 11 },
          callback: (v) => `$${Number(v).toLocaleString()}`,
        },
      },
    },
  };

  ngOnInit(): void {
    if (this.inv.ventas().length > 0) {
      this.calcularTendencia();
    }
    this.cargarDatos();
    this.refresco = interval(30000).subscribe(() => this.cargarDatos());
  }

  ngOnDestroy(): void {
    this.refresco?.unsubscribe();
  }

  private cargarDatos(): void {
    forkJoin({
      resumen: this.inv.cargarDashboardResumen(),
      ventas: this.inv.cargarVentas(),
      gastos: this.inv.cargarGastos(),
    }).subscribe(({ resumen }) => {
      this.aplicarDatos(resumen);
      this.calcularTendencia();
    });
  }

  private calcularTendencia(): void {
    const hoy = new Date();
    const dias = this.periodo();
    const ventas = this.inv.ventas();
    const gastos = this.inv.gastos();
    const ingresos: number[] = [];
    const gastosDias: number[] = [];
    const etiquetas: string[] = [];

    for (let i = dias - 1; i >= 0; i--) {
      const d = new Date(hoy);
      d.setDate(d.getDate() - i);
      const clave = d.toISOString().split('T')[0];

      const totalV = ventas.filter(v => v.fecha.startsWith(clave)).reduce((s, v) => s + v.total, 0);
      const totalG = gastos.filter(g => g.fecha.startsWith(clave)).reduce((s, g) => s + g.monto, 0);

      ingresos.push(totalV);
      gastosDias.push(totalG);

      if (i === 0) {
        etiquetas.push(this.i18n.t('common.today'));
      } else {
        const locale = this.i18n.lang() === 'en' ? 'en' : 'es';
        etiquetas.push(d.toLocaleDateString(locale, { day: 'numeric', month: 'short' }));
      }
    }

    this.lineChartData = {
      labels: etiquetas,
      datasets: [
        {
          data: ingresos,
          label: this.i18n.t('dashboard.income'),
          borderColor: '#0EA5E9',
          backgroundColor: 'rgba(14,165,233,0.1)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#0EA5E9',
          pointRadius: 4,
          pointHoverRadius: 6,
        },
        {
          data: gastosDias,
          label: this.i18n.t('dashboard.expenses'),
          borderColor: '#EF4444',
          backgroundColor: 'rgba(239,68,68,0.05)',
          fill: true,
          tension: 0.4,
          borderDash: [5, 5],
          pointBackgroundColor: '#EF4444',
          pointRadius: 3,
          pointHoverRadius: 5,
        },
      ],
    };
  }

  private aplicarDatos(data: import('../../services/inventario.service').DashboardResumen): void {
    this.gananciaNeta.set(data.ganancia_neta);
    this.cajaActual.set(data.caja_actual);
    this.totalVentas.set(data.ventas_hoy);
    this.totalGastos.set(data.gastos_hoy);
    this.alertasStock.set(data.productos_criticos.map(p => ({
      id: p.id,
      nombre: p.nombre,
      categoria: p.categoria,
      precioCompra: Number(p.precio_compra),
      precioVenta: Number(p.precio_venta),
      stockUnidades: p.stock_unidades,
      unidadesPorCaja: p.unidades_por_caja,
    })));
  }

  cambiarPeriodo(dias: 7 | 30) {
    this.periodo.set(dias);
    this.calcularTendencia();
  }
}
