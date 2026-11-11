import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard],
  },
  {
    path: 'inventario',
    loadComponent: () => import('./components/inventario/inventario.component').then(m => m.InventarioComponent),
    canActivate: [authGuard, adminGuard],
  },
  {
    path: 'registro-ventas',
    loadComponent: () => import('./components/registro-ventas/registro-ventas.component').then(m => m.RegistroVentasComponent),
    canActivate: [authGuard],
  },
  {
    path: 'caja-diaria',
    loadComponent: () => import('./components/caja-diaria/caja-diaria.component').then(m => m.CajaDiariaComponent),
    canActivate: [authGuard],
  },
  {
    path: 'alertas-stock',
    loadComponent: () => import('./components/alertas-stock/alertas-stock.component').then(m => m.AlertasStockComponent),
    canActivate: [authGuard, adminGuard],
  },
  {
    path: 'eliminar-ventas',
    loadComponent: () => import('./components/eliminar-ventas/eliminar-ventas.component').then(m => m.EliminarVentasComponent),
    canActivate: [authGuard, adminGuard],
  },
  {
    path: 'usuarios',
    loadComponent: () => import('./components/usuarios/usuarios.component').then(m => m.UsuariosComponent),
    canActivate: [authGuard, adminGuard],
  },
];
