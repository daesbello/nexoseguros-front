import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Rol, SesionStore } from '../state/sesion.store';

/** Guardia de ruta por rol (RBAC). Si no cumple, redirige a /ingresar conservando el destino. */
export function rolGuard(...roles: Rol[]): CanActivateFn {
  return (_route, state) => {
    const sesion = inject(SesionStore);
    const router = inject(Router);
    return sesion.tieneRol(...roles)
      ? true
      : router.createUrlTree(['/ingresar'], { queryParams: { volver: state.url } });
  };
}
