import { Component, inject, input, signal, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { SolicitudesApi } from '../../core/api/solicitudes-api.service';
import { mensajeDeError } from '../../core/api/api-simulada.interceptor';
import { Solicitud } from '../../core/models/solicitud.model';
import { IDLE, LOADING, RemoteState, exito, fallo } from '../../core/models/remote-state';
import { obtenerRamo } from '../../core/models/ramo.model';
import { EstadoBadge } from '../../shared/ui/estado-badge';
import { FechaPipe, MonedaPipe } from '../../shared/formato.pipes';

/** VISTA + VM ligero — Consulta pública del estado de una solicitud (código + correo). */
@Component({
  selector: 'nx-mis-solicitudes-page',
  imports: [ReactiveFormsModule, EstadoBadge, FechaPipe, MonedaPipe],
  template: `
    <h1 class="h1">Mis solicitudes</h1>
    <form class="tarjeta form-linea" [formGroup]="form" (ngSubmit)="consultar()" novalidate>
      <div class="campo">
        <label class="campo__etiqueta" for="q-codigo">Código de seguimiento</label>
        <input class="control mayus" id="q-codigo" formControlName="codigo" placeholder="NX-2026-00000" />
      </div>
      <div class="campo">
        <label class="campo__etiqueta" for="q-correo">Correo registrado</label>
        <input class="control" id="q-correo" type="email" formControlName="correo" autocomplete="email" />
      </div>
      <button class="btn btn--primario" type="submit" [disabled]="estado().status === 'loading'">Consultar</button>
    </form>
    <p class="campo__ayuda">Demo: prueba con <code>NX-2026-10458</code> y <code>laura&#64;ejemplo.com</code>.</p>

    <div aria-live="polite">
      @switch (estado().status) {
        @case ('loading') { <p class="cargando" role="status"><span class="spinner" aria-hidden="true"></span> Buscando…</p> }
        @case ('error') { <p class="alerta alerta--error" role="alert">⚠ {{ err() }}</p> }
        @case ('success') {
          @if (sol(); as s) {
            <section class="tarjeta" aria-labelledby="t-sol">
              <div class="fila-entre">
                <h2 class="h2" id="t-sol">{{ s.codigo }} · {{ ramo(s) }}</h2>
                <nx-estado-badge [estado]="s.estado" />
              </div>
              <p class="texto-suave">Radicada el {{ s.fecha | fecha }} · {{ s.oferta.aseguradora }} · {{ s.oferta.primaAnual | moneda }}/año</p>
              <h3 class="h3">Historial</h3>
              <ol class="linea-tiempo">
                @for (o of s.observaciones; track $index) {
                  <li><span class="texto-suave">{{ o.fecha | fecha }} — {{ o.autor }}</span><br />{{ o.texto }}</li>
                }
              </ol>
            </section>
          }
        }
      }
    </div>
  `,
})
export class MisSolicitudesPage implements OnInit {
  /** Query param ?codigo= (se llena al venir desde la confirmación). */
  readonly codigo = input<string>();
  private readonly api = inject(SolicitudesApi);
  protected readonly estado = signal<RemoteState<Solicitud>>(IDLE);
  protected readonly form = new FormGroup({
    codigo: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    correo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });

  ngOnInit(): void {
    if (this.codigo()) this.form.controls.codigo.setValue(this.codigo()!);
  }

  protected async consultar(): Promise<void> {
    if (this.form.invalid) {
      this.estado.set(fallo('Escribe el código y un correo válido.'));
      return;
    }
    const { codigo, correo } = this.form.getRawValue();
    this.estado.set(LOADING);
    try {
      this.estado.set(exito(await firstValueFrom(this.api.consultar(codigo, correo))));
    } catch (e) {
      this.estado.set(fallo(mensajeDeError(e)));
    }
  }

  protected sol(): Solicitud | null {
    const e = this.estado();
    return e.status === 'success' ? e.data : null;
  }
  protected err(): string {
    const e = this.estado();
    return e.status === 'error' ? e.error : '';
  }
  protected ramo(s: Solicitud): string {
    return obtenerRamo(s.ramo).nombre;
  }
}
