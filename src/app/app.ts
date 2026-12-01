import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SesionStore } from './core/state/sesion.store';

/** APP SHELL — Cabecera responsiva, navegación según rol y contenedor de rutas. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  protected readonly sesion = inject(SesionStore);
  private readonly router = inject(Router);
  /** Estado local: menú desplegable en móvil. */
  protected readonly menuAbierto = signal(false);

  protected salir(): void {
    this.sesion.salir();
    this.menuAbierto.set(false);
    void this.router.navigateByUrl('/');
  }
}
