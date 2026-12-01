import { Component, inject, signal } from '@angular/core';
import { ConfigStore } from '../../core/state/config.store';
import { BaseDatosSimulada } from '../../core/api/base-datos-simulada';
import { ASEGURADORAS } from '../../core/models/oferta.model';

/** VISTA — Consola de administración: modifica el ESTADO GLOBAL (ConfigStore). */
@Component({
  selector: 'nx-admin-page',
  template: `
    <h1 class="h1">Consola de administración</h1>
    <div class="dos-columnas">
      <section class="tarjeta" aria-labelledby="t-aseg">
        <h2 class="h2" id="t-aseg">Aseguradoras aliadas habilitadas</h2>
        <p class="texto-suave">Solo las habilitadas participan en el comparador de ofertas.</p>
        <ul class="lista-limpia">
          @for (a of aseguradoras; track a.id) {
            <li>
              <label class="check">
                <input type="checkbox" [checked]="config.aseguradorasHabilitadas().includes(a.id)" (change)="config.alternarAseguradora(a.id)" />
                <span><strong>{{ a.nombre }}</strong> — factor {{ a.factor }} · {{ a.beneficio }}</span>
              </label>
            </li>
          }
        </ul>
      </section>
      <section class="tarjeta" aria-labelledby="t-sim">
        <h2 class="h2" id="t-sim">Simulación de integración (demo)</h2>
        <label class="check">
          <input type="checkbox" [checked]="config.simularFalla()" (change)="config.definirSimularFalla(!config.simularFalla())" />
          <span>Simular caída de la API de aseguradoras (HTTP 503)</span>
        </label>
        <div class="campo">
          <label class="campo__etiqueta" for="a-lat">Latencia simulada de la API</label>
          <select class="control" id="a-lat" [value]="config.latenciaMs()" (change)="cambiarLatencia($event)">
            <option value="300">300 ms</option>
            <option value="900">900 ms</option>
            <option value="2000">2 s</option>
          </select>
        </div>
        <div class="acciones">
          <button type="button" class="btn btn--secundario" (click)="restablecer()">Restablecer datos de demostración</button>
        </div>
        @if (mensaje(); as m) { <p class="alerta" role="status">{{ m }}</p> }
      </section>
    </div>
  `,
})
export class AdminPage {
  protected readonly config = inject(ConfigStore);
  private readonly db = inject(BaseDatosSimulada);
  protected readonly aseguradoras = ASEGURADORAS;
  protected readonly mensaje = signal<string | null>(null);

  protected cambiarLatencia(ev: Event): void {
    this.config.definirLatencia(Number((ev.target as HTMLSelectElement).value));
  }

  protected restablecer(): void {
    this.config.restablecer();
    this.db.reiniciar();
    sessionStorage.removeItem('nx.cotizacion');
    this.mensaje.set('Configuración y solicitudes de ejemplo restablecidas.');
  }
}
