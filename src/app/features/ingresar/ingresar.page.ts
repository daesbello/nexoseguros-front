import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { SesionStore } from '../../core/state/sesion.store';

/** VISTA — Ingreso simulado por rol (prototipo sin credenciales reales). */
@Component({
  selector: 'nx-ingresar-page',
  template: `
    <section class="tarjeta angosta">
      <h1 class="h1">Ingresar al portal interno</h1>
      <p class="texto-suave">Prototipo académico: el ingreso es simulado y no solicita contraseñas.</p>
      <div class="acciones acciones--columna">
        <button type="button" class="btn btn--primario" (click)="ingresar('asesor')">Ingresar como Asesor comercial</button>
        <button type="button" class="btn btn--secundario" (click)="ingresar('admin')">Ingresar como Administrador</button>
      </div>
    </section>
  `,
})
export class IngresarPage {
  readonly volver = input<string>();
  private readonly sesion = inject(SesionStore);
  private readonly router = inject(Router);

  protected ingresar(rol: 'asesor' | 'admin'): void {
    this.sesion.ingresarComo(rol);
    void this.router.navigateByUrl(this.volver() ?? (rol === 'asesor' ? '/asesor' : '/admin'));
  }
}
