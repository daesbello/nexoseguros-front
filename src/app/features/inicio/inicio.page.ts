import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RAMOS } from '../../core/models/ramo.model';

/** VISTA — Paso 1 (Selección de ramo). Ley de Hick: exactamente cuatro opciones claras. */
@Component({
  selector: 'nx-inicio-page',
  imports: [RouterLink],
  template: `
    <section class="hero">
      <h1 class="h1">Cotiza tu seguro en 4 pasos</h1>
      <p class="hero__sub">Compara ofertas de varias aseguradoras aliadas y radica tu solicitud sin repetir información.</p>
    </section>
    <h2 class="h2" id="t-ramos">¿Qué quieres asegurar?</h2>
    <ul class="rejilla-ramos" aria-labelledby="t-ramos">
      @for (r of ramos; track r.id) {
        <li>
          <a class="ramo" [routerLink]="['/cotizar', r.id]">
            <span class="ramo__icono" aria-hidden="true">{{ r.icono }}</span>
            <span class="ramo__nombre">{{ r.nombre }}</span>
            <span class="ramo__desc">{{ r.descripcion }}</span>
            <span class="ramo__cta">Cotizar →</span>
          </a>
        </li>
      }
    </ul>
    <section class="tarjeta aviso">
      <p><strong>¿Ya radicaste una solicitud?</strong> Consulta su estado con tu código.</p>
      <a class="btn btn--secundario" routerLink="/mis-solicitudes">Consultar mis solicitudes</a>
    </section>
  `,
})
export class InicioPage {
  protected readonly ramos = RAMOS;
}
