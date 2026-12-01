import { Component, input, output, signal } from '@angular/core';
import { Oferta } from '../../core/models/oferta.model';
import { MonedaPipe } from '../formato.pipes';

/**
 * VISTA (presentacional) — Tarjeta comparativa de una oferta.
 * Recibe datos por input y emite eventos por output: no conoce servicios ni stores.
 * `verExclusiones` es ESTADO LOCAL de componente (solo importa a esta tarjeta).
 */
@Component({
  selector: 'nx-oferta-card',
  imports: [MonedaPipe],
  template: `
    <article class="oferta" [class.is-seleccionada]="seleccionada()" [attr.aria-labelledby]="'of-' + oferta().id">
      @if (oferta().recomendada) {
        <p class="oferta__etiqueta">★ Menor precio</p>
      }
      <h3 class="oferta__nombre" [id]="'of-' + oferta().id">{{ oferta().aseguradora }}</h3>
      <p class="oferta__precio">
        <strong>{{ oferta().primaAnual | moneda }}</strong> <span class="texto-suave">/ año</span>
      </p>
      <p class="texto-suave">o {{ oferta().primaMensual | moneda }} mensuales</p>
      <dl class="oferta__datos">
        <dt>Deducible</dt>
        <dd>{{ oferta().deducible }}</dd>
      </dl>
      <h4 class="oferta__subt">Coberturas</h4>
      <ul class="oferta__lista">
        @for (c of oferta().coberturas; track c) {
          <li>✓ {{ c }}</li>
        }
      </ul>
      <button type="button" class="btn-enlace" (click)="verExclusiones.set(!verExclusiones())"
              [attr.aria-expanded]="verExclusiones()" [attr.aria-controls]="'exc-' + oferta().id">
        {{ verExclusiones() ? 'Ocultar' : 'Ver' }} exclusiones
      </button>
      @if (verExclusiones()) {
        <ul class="oferta__lista oferta__lista--exc" [id]="'exc-' + oferta().id">
          @for (e of oferta().exclusiones; track e) {
            <li>✕ {{ e }}</li>
          }
        </ul>
      }
      <button type="button" class="btn" [class.btn--primario]="!seleccionada()" [class.btn--seleccionado]="seleccionada()"
              [attr.aria-pressed]="seleccionada()" (click)="elegir.emit(oferta())">
        {{ seleccionada() ? '✓ Oferta seleccionada' : 'Seleccionar esta oferta' }}
      </button>
    </article>
  `,
})
export class OfertaCard {
  readonly oferta = input.required<Oferta>();
  readonly seleccionada = input(false);
  readonly elegir = output<Oferta>();
  protected readonly verExclusiones = signal(false);
}
