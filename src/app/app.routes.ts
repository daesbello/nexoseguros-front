import { Routes } from '@angular/router';
import { rolGuard } from './core/guards/rol.guard';

/**
 * Enrutador raíz con CARGA DIFERIDA por dominio: cada feature es un bloque (chunk) independiente.
 * Esta frontera por dominios es la misma que permitiría extraerlos como microfrontends
 * (Native Federation / Module Federation) cuando la organización lo requiera.
 */
export const routes: Routes = [
  { path: '', title: 'NexoSeguros | Cotiza tu seguro', loadComponent: () => import('./features/inicio/inicio.page').then((m) => m.InicioPage) },
  { path: 'cotizar/:ramo', title: 'NexoSeguros | Cotizador', loadComponent: () => import('./features/cotizador/cotizador.page').then((m) => m.CotizadorPage) },
  { path: 'mis-solicitudes', title: 'NexoSeguros | Mis solicitudes', loadComponent: () => import('./features/solicitudes/mis-solicitudes.page').then((m) => m.MisSolicitudesPage) },
  { path: 'ayuda', title: 'NexoSeguros | Ayuda', loadComponent: () => import('./features/ayuda/ayuda.page').then((m) => m.AyudaPage) },
  { path: 'ingresar', title: 'NexoSeguros | Ingresar', loadComponent: () => import('./features/ingresar/ingresar.page').then((m) => m.IngresarPage) },
  {
    path: 'asesor', title: 'NexoSeguros | Bandeja del asesor', canActivate: [rolGuard('asesor', 'admin')],
    loadComponent: () => import('./features/asesor/bandeja.page').then((m) => m.BandejaPage),
  },
  {
    path: 'admin', title: 'NexoSeguros | Administración', canActivate: [rolGuard('admin')],
    loadComponent: () => import('./features/admin/admin.page').then((m) => m.AdminPage),
  },
  { path: '**', redirectTo: '' },
];
