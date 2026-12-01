import { Component, input, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Oferta } from '../../../core/models/oferta.model';
import { ItemResumen } from '../../../core/models/ramo.model';
import { Contacto } from '../../../core/models/solicitud.model';
import { MonedaPipe } from '../../../shared/formato.pipes';

/**
 * VISTA — Paso 4: resumen y datos de contacto.
 * Los datos personales solo viven en este formulario local (no van al sessionStorage).
 */
@Component({
  selector: 'nx-paso-radicacion',
  imports: [ReactiveFormsModule, MonedaPipe],
  template: `
    <div class="dos-columnas">
      <section class="tarjeta" aria-labelledby="t-resumen">
        <h2 class="h2" id="t-resumen">Resumen de tu cotización</h2>
        <dl class="resumen">
          @for (r of resumen(); track r.etiqueta) {
            <div><dt>{{ r.etiqueta }}</dt><dd>{{ r.valor }}</dd></div>
          }
          <div><dt>Aseguradora</dt><dd>{{ oferta().aseguradora }}</dd></div>
          <div><dt>Prima anual</dt><dd><strong>{{ oferta().primaAnual | moneda }}</strong></dd></div>
          <div><dt>Deducible</dt><dd>{{ oferta().deducible }}</dd></div>
        </dl>
        <p class="campo__ayuda">NexoSeguros es intermediario: la aseguradora confirmará la emisión de la póliza.</p>
      </section>

      <form class="tarjeta" [formGroup]="form" (ngSubmit)="enviar()" novalidate aria-labelledby="t-contacto">
        <h2 class="h2" id="t-contacto">¿Cómo te contactamos?</h2>
        <div class="campo">
          <label class="campo__etiqueta" for="c-nombre">Nombre completo *</label>
          <input class="control" id="c-nombre" formControlName="nombre" autocomplete="name"
                 [attr.aria-invalid]="mostrar('nombre') || null" [attr.aria-describedby]="mostrar('nombre') ? 'e-nombre' : null" />
          @if (mostrar('nombre')) { <p class="campo__error" id="e-nombre">⚠ Escribe tu nombre (mínimo 3 letras).</p> }
        </div>
        <div class="campo">
          <label class="campo__etiqueta" for="c-correo">Correo electrónico *</label>
          <input class="control" id="c-correo" type="email" formControlName="correo" autocomplete="email"
                 [attr.aria-invalid]="mostrar('correo') || null" [attr.aria-describedby]="mostrar('correo') ? 'e-correo' : null" />
          @if (mostrar('correo')) { <p class="campo__error" id="e-correo">⚠ Escribe un correo válido, por ejemplo nombre&#64;dominio.com.</p> }
        </div>
        <div class="campo">
          <label class="campo__etiqueta" for="c-tel">Celular *</label>
          <input class="control" id="c-tel" type="tel" inputmode="numeric" formControlName="telefono" autocomplete="tel"
                 [attr.aria-invalid]="mostrar('telefono') || null" [attr.aria-describedby]="mostrar('telefono') ? 'e-tel' : null" />
          @if (mostrar('telefono')) { <p class="campo__error" id="e-tel">⚠ El celular debe tener 10 dígitos y empezar por 3.</p> }
        </div>
        <label class="check">
          <input type="checkbox" formControlName="autorizacion" [attr.aria-invalid]="mostrar('autorizacion') || null" />
          <span>Autorizo el tratamiento de mis datos personales conforme a la Ley 1581 de 2012. *</span>
        </label>
        @if (mostrar('autorizacion')) { <p class="campo__error">⚠ Debes aceptar la autorización para radicar.</p> }

        @if (error(); as msg) {
          <p class="alerta alerta--error" role="alert">⚠ {{ msg }}</p>
        }
        <div class="acciones">
          <button type="button" class="btn btn--secundario" (click)="volver.emit()" [disabled]="enviando()">← Volver a ofertas</button>
          <button type="submit" class="btn btn--primario" [disabled]="enviando()">
            {{ enviando() ? 'Radicando…' : 'Solicitar póliza' }}
          </button>
        </div>
      </form>
    </div>
  `,
})
export class PasoRadicacion {
  readonly oferta = input.required<Oferta>();
  readonly resumen = input.required<ItemResumen[]>();
  readonly enviando = input(false);
  readonly error = input<string | null>(null);
  readonly radicar = output<Contacto>();
  readonly volver = output<void>();

  private readonly intento = signal(false);
  protected readonly form = new FormGroup({
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    correo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    telefono: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^3\d{9}$/)] }),
    autorizacion: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
  });

  protected mostrar(campo: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[campo];
    return c.invalid && (c.touched || this.intento());
  }

  protected enviar(): void {
    this.intento.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const { nombre, correo, telefono } = this.form.getRawValue();
    this.radicar.emit({ nombre: nombre.trim(), correo: correo.trim().toLowerCase(), telefono });
  }
}
