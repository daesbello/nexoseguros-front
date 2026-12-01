import { Injectable, computed, effect, signal } from '@angular/core';
import { DatosRiesgo, RamoId } from '../models/ramo.model';
import { Oferta } from '../models/oferta.model';

export type Paso = 2 | 3 | 4;

export interface EstadoCotizacion {
  ramo: RamoId | null;
  paso: Paso;
  datosRiesgo: DatosRiesgo | null;
  ofertaSeleccionada: Oferta | null;
  codigoRadicado: string | null;
}

const CLAVE = 'nx.cotizacion';
export const ESTADO_INICIAL: EstadoCotizacion = {
  ramo: null,
  paso: 2,
  datosRiesgo: null,
  ofertaSeleccionada: null,
  codigoRadicado: null,
};

/**
 * ESTADO DE FLUJO — Datos del trámite mientras el usuario avanza o retrocede.
 * - Fuente única de verdad con signals; solo se modifica mediante métodos (mutaciones explícitas).
 * - Respaldo en sessionStorage para resistir recargas accidentales.
 * - NO guarda datos personales (los de contacto viven solo en el formulario del paso 4).
 */
@Injectable({ providedIn: 'root' })
export class CotizacionStore {
  private readonly estado = signal<EstadoCotizacion>(this.leer());

  readonly ramo = computed(() => this.estado().ramo);
  readonly paso = computed(() => this.estado().paso);
  readonly datosRiesgo = computed(() => this.estado().datosRiesgo);
  readonly ofertaSeleccionada = computed(() => this.estado().ofertaSeleccionada);
  readonly codigoRadicado = computed(() => this.estado().codigoRadicado);

  constructor() {
    effect(() => sessionStorage.setItem(CLAVE, JSON.stringify(this.estado())));
  }

  /** Inicia un trámite nuevo solo si cambió el ramo o el anterior ya fue radicado. */
  iniciar(ramo: RamoId): void {
    const s = this.estado();
    if (s.ramo !== ramo || s.codigoRadicado) {
      this.estado.set({ ...ESTADO_INICIAL, ramo });
    }
  }

  guardarRiesgo(datos: DatosRiesgo): void {
    this.estado.update((s) => ({ ...s, datosRiesgo: datos, ofertaSeleccionada: null, paso: 3 }));
  }

  seleccionarOferta(oferta: Oferta): void {
    this.estado.update((s) => ({ ...s, ofertaSeleccionada: oferta }));
  }

  irAPaso(paso: Paso): void {
    this.estado.update((s) => ({ ...s, paso }));
  }

  marcarRadicada(codigo: string): void {
    this.estado.update((s) => ({ ...s, codigoRadicado: codigo }));
  }

  reiniciar(): void {
    this.estado.set(ESTADO_INICIAL);
  }

  private leer(): EstadoCotizacion {
    try {
      const raw = sessionStorage.getItem(CLAVE);
      return raw ? { ...ESTADO_INICIAL, ...JSON.parse(raw) } : ESTADO_INICIAL;
    } catch {
      return ESTADO_INICIAL;
    }
  }
}
