import { Component, input, output } from '@angular/core';
import { Oferta } from '../../../core/models/oferta.model';
import { RemoteState } from '../../../core/models/remote-state';
import { OfertaCard } from '../../../shared/ui/oferta-card';

/** VISTA — Paso 3: comparador de ofertas. Renderiza cada estado remoto explícitamente. */
@Component({
  selector: 'nx-paso-ofertas',
  imports: [OfertaCard],
  template: `
    <section class="tarjeta" aria-labelledby="t-ofertas">
      <h2 class="h2" id="t-ofertas">Compara las ofertas</h2>
      <div aria-live="polite">
        @switch (estado().status) {
          @case ('loading') {
            <p class="cargando" role="status"><span class="spinner" aria-hidden="true"></span> Consultando a las aseguradoras aliadas…</p>
            <div class="rejilla-ofertas" aria-hidden="true">
              @for (i of [1, 2, 3]; track i) { <div class="oferta oferta--esqueleto"></div> }
            </div>
          }
          @case ('error') {
            <div class="alerta alerta--error" role="alert">
              <p><strong><span aria-hidden="true">⚠</span> No pudimos obtener ofertas.</strong></p>
              <p>{{ mensajeError() }}</p>
              <button type="button" class="btn btn--primario" (click)="reintentar.emit()">Reintentar consulta</button>
            </div>
          }
          @case ('success') {
            <p class="texto-suave">{{ ofertas().length }} ofertas orientativas, ordenadas de menor a mayor precio. Valores ficticios de demostración.</p>
            <div class="rejilla-ofertas">
              @for (o of ofertas(); track o.id) {
                <nx-oferta-card [oferta]="o" [seleccionada]="o.id === seleccionadaId()" (elegir)="seleccionar.emit($event)" />
              }
            </div>
          }
        }
      </div>
      <div class="acciones">
        <button type="button" class="btn btn--secundario" (click)="volver.emit()">← Volver a mis datos</button>
        <button type="button" class="btn btn--primario" [disabled]="!seleccionadaId()" (click)="continuar.emit()">
          Continuar a radicación →
        </button>
      </div>
      @if (estado().status === 'success' && !seleccionadaId()) {
        <p class="campo__ayuda texto-derecha">Selecciona una oferta para continuar.</p>
      }
    </section>
  `,
})
export class PasoOfertas {
  readonly estado = input.required<RemoteState<Oferta[]>>();
  readonly seleccionadaId = input<string | null>(null);
  readonly seleccionar = output<Oferta>();
  readonly reintentar = output<void>();
  readonly volver = output<void>();
  readonly continuar = output<void>();

  protected ofertas(): Oferta[] {
    const e = this.estado();
    return e.status === 'success' ? e.data : [];
  }

  protected mensajeError(): string {
    const e = this.estado();
    return e.status === 'error' ? e.error : '';
  }
}
