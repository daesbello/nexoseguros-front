import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CotizacionStore } from '../../core/state/cotizacion.store';
import { CotizacionesApi } from '../../core/api/cotizaciones-api.service';
import { SolicitudesApi } from '../../core/api/solicitudes-api.service';
import { mensajeDeError } from '../../core/api/api-simulada.interceptor';
import { DatosRiesgo, RamoId, obtenerRamo } from '../../core/models/ramo.model';
import { Oferta } from '../../core/models/oferta.model';
import { Contacto } from '../../core/models/solicitud.model';
import { IDLE, LOADING, RemoteState, exito, fallo } from '../../core/models/remote-state';
import { FORMULARIOS, construirResumen } from './model/campos-riesgo';

/**
 * VIEWMODEL del asistente de cotización (patrón MVVM).
 *
 * - Expone a la Vista únicamente estado de solo lectura (signals / computed) y comandos.
 * - No conoce el DOM ni plantillas: puede probarse sin renderizar componentes.
 * - Orquesta el Modelo: CotizacionStore (estado de flujo), CotizacionesApi y SolicitudesApi.
 * - Se provee a nivel de componente (providers de CotizadorPage): vive lo que vive la pantalla,
 *   mientras que el estado del trámite persiste en el store raíz.
 */
@Injectable()
export class CotizadorViewModel {
  private readonly store = inject(CotizacionStore);
  private readonly cotizacionesApi = inject(CotizacionesApi);
  private readonly solicitudesApi = inject(SolicitudesApi);

  // ---- Estado remoto (propio del VM) ----
  private readonly _ofertas = signal<RemoteState<Oferta[]>>(IDLE);
  private readonly _radicacion = signal<RemoteState<string>>(IDLE);

  // ---- Estado expuesto a la Vista (solo lectura) ----
  readonly ramoId = this.store.ramo;
  readonly paso = this.store.paso;
  readonly datosRiesgo = this.store.datosRiesgo;
  readonly ofertaSeleccionada = this.store.ofertaSeleccionada;
  readonly codigoRadicado = this.store.codigoRadicado;
  readonly ofertas = this._ofertas.asReadonly();
  readonly radicacion = this._radicacion.asReadonly();

  readonly ramo = computed(() => {
    const id = this.ramoId();
    return id ? obtenerRamo(id) : null;
  });
  readonly formulario = computed(() => {
    const id = this.ramoId();
    return id ? FORMULARIOS[id] : null;
  });
  readonly resumen = computed(() => {
    const id = this.ramoId();
    const datos = this.datosRiesgo();
    return id && datos ? construirResumen(id, datos) : [];
  });
  readonly porcentaje = computed(() => (this.codigoRadicado() ? 100 : (this.paso() - 1) * 25));
  readonly puedeContinuarAOfertas = computed(() => this.ofertaSeleccionada() !== null);
  readonly enviando = computed(() => this._radicacion().status === 'loading');

  // ---- Comandos ----
  iniciar(ramo: RamoId): void {
    this.store.iniciar(ramo);
    // Si el usuario recargó la página en el paso de ofertas, se vuelven a consultar.
    if (this.paso() === 3 && this.datosRiesgo()) void this.cargarOfertas();
    if (this.paso() === 4 && !this.ofertaSeleccionada()) this.store.irAPaso(3);
  }

  async confirmarRiesgo(datos: DatosRiesgo): Promise<void> {
    this.store.guardarRiesgo(datos);
    await this.cargarOfertas();
  }

  async cargarOfertas(): Promise<void> {
    const ramo = this.ramoId();
    const datos = this.datosRiesgo();
    if (!ramo || !datos) return;
    this._ofertas.set(LOADING);
    try {
      const ofertas = await firstValueFrom(this.cotizacionesApi.cotizar(ramo, datos));
      this._ofertas.set(exito(ofertas));
    } catch (e) {
      this._ofertas.set(fallo(mensajeDeError(e)));
    }
  }

  seleccionarOferta(oferta: Oferta): void {
    this.store.seleccionarOferta(oferta);
  }

  continuarARadicacion(): void {
    if (this.puedeContinuarAOfertas()) this.store.irAPaso(4);
  }

  volver(): void {
    const paso = this.paso();
    if (paso === 4) this.store.irAPaso(3);
    else if (paso === 3) this.store.irAPaso(2);
  }

  async radicar(contacto: Contacto): Promise<void> {
    const ramo = this.ramoId();
    const oferta = this.ofertaSeleccionada();
    if (!ramo || !oferta || this.enviando()) return;
    this._radicacion.set(LOADING);
    try {
      const solicitud = await firstValueFrom(
        this.solicitudesApi.radicar({ ramo, oferta, resumenRiesgo: this.resumen(), contacto }),
      );
      this._radicacion.set(exito(solicitud.codigo));
      this.store.marcarRadicada(solicitud.codigo);
    } catch (e) {
      this._radicacion.set(fallo(mensajeDeError(e)));
    }
  }

  nuevaCotizacion(): void {
    this.store.reiniciar();
    this._ofertas.set(IDLE);
    this._radicacion.set(IDLE);
  }
}
