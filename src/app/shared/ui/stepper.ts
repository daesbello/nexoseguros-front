import { Component, computed, input } from '@angular/core';

/** VISTA (presentacional) — Barra de progreso numerada del asistente. Solo recibe inputs. */
@Component({
  selector: 'nx-stepper',
  template: `
    <nav class="stepper" aria-label="Progreso de la cotización">
      <div class="stepper__barra" role="progressbar" aria-label="Avance" [attr.aria-valuenow]="porcentaje()" aria-valuemin="0" aria-valuemax="100">
        <span class="stepper__relleno" [style.width.%]="porcentaje()"></span>
      </div>
      <ol class="stepper__lista">
        @for (paso of pasos(); track paso; let i = $index) {
          <li class="stepper__paso"
              [class.is-activo]="i + 1 === actual()"
              [class.is-hecho]="i + 1 < actual() || completado()"
              [attr.aria-current]="i + 1 === actual() ? 'step' : null">
            <span class="stepper__num" aria-hidden="true">{{ i + 1 < actual() || completado() ? '✓' : i + 1 }}</span>
            <span class="stepper__txt">{{ paso }}</span>
          </li>
        }
      </ol>
    </nav>
  `,
})
export class Stepper {
  readonly pasos = input.required<string[]>();
  readonly actual = input.required<number>();
  readonly completado = input(false);
  protected readonly porcentaje = computed(() =>
    this.completado() ? 100 : Math.round(((this.actual() - 1) / this.pasos().length) * 100),
  );
}
