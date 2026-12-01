import { Component, effect, inject, input, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { esRamoValido } from '../../core/models/ramo.model';
import { Stepper } from '../../shared/ui/stepper';
import { CotizadorViewModel } from './cotizador.viewmodel';
import { PasoRiesgo } from './views/paso-riesgo';
import { PasoOfertas } from './views/paso-ofertas';
import { PasoRadicacion } from './views/paso-radicacion';

/**
 * VISTA contenedora (container) del asistente.
 * Su única responsabilidad es enlazar (data binding) el ViewModel con las vistas de cada paso:
 * lee signals del VM y traduce eventos de la UI en comandos del VM. No contiene reglas de negocio.
 */
@Component({
  selector: 'nx-cotizador-page',
  imports: [Stepper, PasoRiesgo, PasoOfertas, PasoRadicacion, RouterLink],
  providers: [CotizadorViewModel],
  template: `
    @if (vm.ramo(); as ramo) {
      <header class="encabezado-paso">
        <p class="texto-suave">Seguro de {{ ramo.nombre }} · {{ vm.porcentaje() }} % completado</p>
        <h1 class="h1"><span aria-hidden="true">{{ ramo.icono }}</span> Cotiza tu seguro de {{ ramo.nombre }}</h1>
      </header>
      <nx-stepper [pasos]="pasos" [actual]="vm.codigoRadicado() ? 4 : vm.paso()" [completado]="!!vm.codigoRadicado()" />

      @if (vm.codigoRadicado(); as codigo) {
        <section class="tarjeta confirmacion" role="status" aria-live="polite">
          <p class="confirmacion__icono" aria-hidden="true">✓</p>
          <h2 class="h2">¡Solicitud radicada!</h2>
          <p>Tu código de seguimiento es</p>
          <p class="codigo">{{ codigo }}</p>
          <p class="texto-suave">Un asesor de NexoSeguros revisará tu solicitud. Guarda el código para consultar el estado.</p>
          <div class="acciones acciones--centro">
            <a class="btn btn--secundario" routerLink="/mis-solicitudes" [queryParams]="{ codigo }">Consultar estado</a>
            <button type="button" class="btn btn--primario" (click)="nueva()">Nueva cotización</button>
          </div>
        </section>
      } @else {
        @switch (vm.paso()) {
          @case (2) {
            @for (def of [vm.formulario()!]; track def.titulo) {
              <nx-paso-riesgo [definicion]="def" [valores]="vm.datosRiesgo()"
                              (confirmar)="vm.confirmarRiesgo($event)" (cancelar)="irAInicio()" />
            }
          }
          @case (3) {
            <nx-paso-ofertas [estado]="vm.ofertas()" [seleccionadaId]="vm.ofertaSeleccionada()?.id ?? null"
                             (seleccionar)="vm.seleccionarOferta($event)" (reintentar)="vm.cargarOfertas()"
                             (volver)="vm.volver()" (continuar)="vm.continuarARadicacion()" />
          }
          @case (4) {
            <nx-paso-radicacion [oferta]="vm.ofertaSeleccionada()!" [resumen]="vm.resumen()"
                                [enviando]="vm.enviando()" [error]="errorRadicacion()"
                                (radicar)="vm.radicar($event)" (volver)="vm.volver()" />
          }
        }
      }
    }
  `,
})
export class CotizadorPage {
  /** Parámetro de ruta :ramo enlazado como input (withComponentInputBinding). */
  readonly ramo = input.required<string>();
  protected readonly vm = inject(CotizadorViewModel);
  private readonly router = inject(Router);
  protected readonly pasos = ['Producto', 'Tus datos', 'Ofertas', 'Radicación'];

  constructor() {
    // Solo debe reaccionar al parámetro :ramo. `untracked` evita que el efecto se suscriba
    // a los signals del store que lee iniciar() (si no, se reiniciaría el trámite al radicar).
    effect(() => {
      const r = this.ramo();
      untracked(() => {
        if (esRamoValido(r)) this.vm.iniciar(r);
        else void this.router.navigateByUrl('/');
      });
    });
    // Accesibilidad: al cambiar de paso se lleva el foco al inicio del contenido.
    effect(() => {
      this.vm.paso();
      queueMicrotask(() => document.getElementById('contenido')?.focus());
    });
  }

  protected errorRadicacion(): string | null {
    const r = this.vm.radicacion();
    return r.status === 'error' ? r.error : null;
  }

  protected irAInicio(): void {
    void this.router.navigateByUrl('/');
  }

  protected nueva(): void {
    this.vm.nuevaCotizacion();
    void this.router.navigateByUrl('/');
  }
}
