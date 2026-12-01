import { Injectable, computed, effect, signal } from '@angular/core';

export type Rol = 'invitado' | 'asesor' | 'admin';

interface Sesion {
  rol: Rol;
  nombre: string;
}

const CLAVE = 'nx.sesion';
const INVITADO: Sesion = { rol: 'invitado', nombre: '' };

/**
 * ESTADO GLOBAL — Sesión y rol del usuario (control de acceso RBAC).
 * En el prototipo el ingreso es simulado (sin contraseñas); en producción
 * este store recibiría el token del backend de autenticación.
 */
@Injectable({ providedIn: 'root' })
export class SesionStore {
  private readonly sesion = signal<Sesion>(this.leer());

  readonly rol = computed(() => this.sesion().rol);
  readonly nombre = computed(() => this.sesion().nombre);
  readonly autenticado = computed(() => this.sesion().rol !== 'invitado');

  constructor() {
    effect(() => sessionStorage.setItem(CLAVE, JSON.stringify(this.sesion())));
  }

  ingresarComo(rol: Exclude<Rol, 'invitado'>): void {
    this.sesion.set({ rol, nombre: rol === 'asesor' ? 'Asesor Demo' : 'Administrador Demo' });
  }

  salir(): void {
    this.sesion.set(INVITADO);
  }

  tieneRol(...roles: Rol[]): boolean {
    return roles.includes(this.sesion().rol);
  }

  private leer(): Sesion {
    try {
      const raw = sessionStorage.getItem(CLAVE);
      return raw ? (JSON.parse(raw) as Sesion) : INVITADO;
    } catch {
      return INVITADO;
    }
  }
}
