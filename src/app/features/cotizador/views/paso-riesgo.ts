import { Component, DestroyRef, ElementRef, OnInit, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DatosRiesgo } from '../../../core/models/ramo.model';
import { CampoDef, DefinicionFormulario } from '../model/campos-riesgo';
import { MonedaPipe } from '../../../shared/formato.pipes';

/**
 * VISTA — Paso 2: captura del riesgo con Reactive Forms.
 * Genera el formulario a partir de la definición declarativa del ramo y aplica
 * divulgación progresiva (los campos condicionales se habilitan/inhabilitan).
 * El formulario es estado LOCAL; al confirmar, emite los datos al ViewModel.
 */
@Component({
  selector: 'nx-paso-riesgo',
  imports: [ReactiveFormsModule, MonedaPipe],
  template: `
    <form [formGroup]="form" (ngSubmit)="enviar()" novalidate class="tarjeta">
      <h2 class="h2">{{ definicion().titulo }}</h2>
      <p class="texto-suave">Los campos marcados con <span aria-hidden="true">*</span><span class="sr-only">asterisco</span> son obligatorios.</p>

      <div class="rejilla-campos">
        @for (c of definicion().campos; track c.nombre) {
          @if (esVisible(c)) {
            @switch (c.tipo) {
              @case ('radio') {
                <fieldset class="campo campo--ancho" [attr.aria-describedby]="describedBy(c)" [attr.aria-invalid]="error(c) ? true : null">
                  <legend class="campo__etiqueta">{{ c.etiqueta }} <span aria-hidden="true">*</span></legend>
                  <div class="radios">
                    @for (o of c.opciones; track o.valor) {
                      <label class="radio">
                        <input type="radio" [formControlName]="c.nombre" [value]="o.valor" [name]="c.nombre" />
                        <span>{{ o.etiqueta }}</span>
                      </label>
                    }
                  </div>
                  @if (error(c); as msg) {
                    <p class="campo__error" [id]="'err-' + c.nombre"><span aria-hidden="true">⚠</span> {{ msg }}</p>
                  }
                </fieldset>
              }
              @case ('select') {
                <div class="campo">
                  <label class="campo__etiqueta" [for]="'c-' + c.nombre">{{ c.etiqueta }} <span aria-hidden="true">*</span></label>
                  <select class="control" [id]="'c-' + c.nombre" [formControlName]="c.nombre"
                          [attr.aria-invalid]="error(c) ? true : null" [attr.aria-describedby]="describedBy(c)" aria-required="true">
                    <option value="" disabled>Selecciona una opción</option>
                    @for (o of c.opciones; track o.valor) {
                      <option [value]="o.valor">{{ o.etiqueta }}</option>
                    }
                  </select>
                  @if (error(c); as msg) {
                    <p class="campo__error" [id]="'err-' + c.nombre"><span aria-hidden="true">⚠</span> {{ msg }}</p>
                  }
                </div>
              }
              @default {
                <div class="campo">
                  <label class="campo__etiqueta" [for]="'c-' + c.nombre">{{ c.etiqueta }} <span aria-hidden="true">*</span></label>
                  <input class="control" [id]="'c-' + c.nombre" [formControlName]="c.nombre"
                         [type]="c.tipo === 'texto' ? 'text' : 'number'"
                         [attr.inputmode]="c.tipo === 'texto' ? null : 'numeric'"
                         [placeholder]="c.placeholder ?? ''" [class.mayus]="c.mayusculas"
                         [attr.aria-invalid]="error(c) ? true : null" [attr.aria-describedby]="describedBy(c)" aria-required="true" />
                  @if (c.tipo === 'moneda' && valor(c)) {
                    <p class="campo__ayuda campo__ayuda--valor">= {{ valor(c) | moneda }}</p>
                  }
                  @if (c.ayuda) {
                    <p class="campo__ayuda" [id]="'ay-' + c.nombre"><span aria-hidden="true">ℹ</span> {{ c.ayuda }}</p>
                  }
                  @if (error(c); as msg) {
                    <p class="campo__error" [id]="'err-' + c.nombre"><span aria-hidden="true">⚠</span> {{ msg }}</p>
                  }
                </div>
              }
            }
          }
        }
      </div>

      @if (errorGrupo(); as msg) {
        <p class="alerta alerta--error" role="alert"><span aria-hidden="true">⚠</span> {{ msg }}</p>
      }

      <div class="acciones">
        <button type="button" class="btn btn--secundario" (click)="cancelar.emit()">← Cambiar de producto</button>
        <button type="submit" class="btn btn--primario">Ver ofertas →</button>
      </div>
    </form>
  `,
})
export class PasoRiesgo implements OnInit {
  readonly definicion = input.required<DefinicionFormulario>();
  readonly valores = input<DatosRiesgo | null>(null);
  readonly confirmar = output<DatosRiesgo>();
  readonly cancelar = output<void>();

  protected form = new FormGroup<Record<string, FormControl<string | number | null>>>({});
  protected readonly intentoEnvio = signal(false);
  private readonly visibles = signal<ReadonlySet<string>>(new Set());
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  ngOnInit(): void {
    const def = this.definicion();
    const previos = this.valores() ?? {};
    const controles: Record<string, FormControl<string | number | null>> = {};
    for (const c of def.campos) {
      controles[c.nombre] = new FormControl(previos[c.nombre] ?? c.valorInicial, c.validadores);
    }
    this.form = new FormGroup(controles, { validators: def.validadoresGrupo });
    this.actualizarVisibilidad();
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.actualizarVisibilidad());
  }

  /** Divulgación progresiva: un campo oculto se inhabilita y así no participa en la validación. */
  private actualizarVisibilidad(): void {
    const valores = this.form.getRawValue() as DatosRiesgo;
    const visibles = new Set<string>();
    for (const c of this.definicion().campos) {
      const ctrl = this.form.controls[c.nombre];
      const visible = c.visibleSi ? c.visibleSi(valores) : true;
      if (visible) visibles.add(c.nombre);
      if (visible && ctrl.disabled) ctrl.enable({ emitEvent: false });
      if (!visible && ctrl.enabled) ctrl.disable({ emitEvent: false });
    }
    this.form.updateValueAndValidity({ emitEvent: false });
    this.visibles.set(visibles);
  }

  protected esVisible(c: CampoDef): boolean {
    return this.visibles().has(c.nombre);
  }

  protected valor(c: CampoDef): string | number | null {
    return this.form.controls[c.nombre]?.value ?? null;
  }

  protected error(c: CampoDef): string | null {
    const ctrl = this.form.controls[c.nombre];
    if (!ctrl || ctrl.valid || !(ctrl.touched || this.intentoEnvio())) return null;
    const clave = Object.keys(ctrl.errors ?? {})[0];
    return c.mensajes[clave] ?? 'Valor no válido.';
  }

  protected errorGrupo(): string | null {
    const errores = this.form.errors;
    if (!errores || !(this.intentoEnvio() || this.form.touched)) return null;
    const clave = Object.keys(errores)[0];
    return this.definicion().mensajesGrupo[clave] ?? null;
  }

  protected describedBy(c: CampoDef): string | null {
    const ids = [c.ayuda ? 'ay-' + c.nombre : null, this.error(c) ? 'err-' + c.nombre : null].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  }

  protected enviar(): void {
    this.intentoEnvio.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      // Accesibilidad: llevar el foco al primer campo con error.
      queueMicrotask(() => this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"] input, [aria-invalid="true"]')?.focus());
      return;
    }
    const datos: DatosRiesgo = {};
    for (const c of this.definicion().campos) {
      const ctrl = this.form.controls[c.nombre];
      if (ctrl.disabled) continue;
      const v = ctrl.value;
      if (c.tipo === 'numero' || c.tipo === 'moneda') datos[c.nombre] = v === null || v === '' ? null : Number(v);
      else datos[c.nombre] = c.mayusculas && typeof v === 'string' ? v.trim().toUpperCase() : v;
    }
    this.confirmar.emit(datos);
  }
}
