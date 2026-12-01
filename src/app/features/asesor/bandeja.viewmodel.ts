import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { SolicitudesApi } from '../../core/api/solicitudes-api.service';
import { mensajeDeError } from '../../core/api/api-simulada.interceptor';
import { SesionStore } from '../../core/state/sesion.store';
import { ESTADOS_SOLICITUD, EstadoSolicitud, Solicitud } from '../../core/models/solicitud.model';
import { RamoId } from '../../core/models/ramo.model';
import { IDLE, LOADING, RemoteState, exito, fallo } from '../../core/models/remote-state';

export interface Filtros {
  estado: EstadoSolicitud | 'todos';
  ramo: RamoId | 'todos';
  texto: string;
}

/**
 * VIEWMODEL de la bandeja del asesor (MVVM).
 * Filtros, contadores y selección se derivan con computed(): la Vista nunca filtra ni cuenta.
 */
@Injectable()
export class BandejaViewModel {
  private readonly api = inject(SolicitudesApi);
  private readonly sesion = inject(SesionStore);

  private readonly _lista = signal<RemoteState<Solicitud[]>>(IDLE);
  private readonly _guardando = signal(false);
  private readonly _mensaje = signal<string | null>(null);
  readonly filtros = signal<Filtros>({ estado: 'todos', ramo: 'todos', texto: '' });
  readonly codigoSeleccionado = signal<string | null>(null);

  readonly estadoLista = this._lista.asReadonly();
  readonly guardando = this._guardando.asReadonly();
  readonly mensaje = this._mensaje.asReadonly();

  readonly todas = computed(() => {
    const l = this._lista();
    return l.status === 'success' ? l.data : [];
  });

  readonly filtradas = computed(() => {
    const { estado, ramo, texto } = this.filtros();
    const q = texto.trim().toLowerCase();
    return this.todas()
      .filter((s) => estado === 'todos' || s.estado === estado)
      .filter((s) => ramo === 'todos' || s.ramo === ramo)
      .filter((s) => !q || s.codigo.toLowerCase().includes(q) || s.contacto.nombre.toLowerCase().includes(q))
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  });

  readonly contadores = computed(() => {
    const base = Object.fromEntries(ESTADOS_SOLICITUD.map((e) => [e, 0])) as Record<EstadoSolicitud, number>;
    for (const s of this.todas()) base[s.estado]++;
    return base;
  });

  readonly seleccionada = computed(() => this.todas().find((s) => s.codigo === this.codigoSeleccionado()) ?? null);

  async cargar(): Promise<void> {
    this._lista.set(LOADING);
    try {
      this._lista.set(exito(await firstValueFrom(this.api.listar())));
    } catch (e) {
      this._lista.set(fallo(mensajeDeError(e)));
    }
  }

  actualizarFiltro<K extends keyof Filtros>(clave: K, valor: Filtros[K]): void {
    this.filtros.update((f) => ({ ...f, [clave]: valor }));
  }

  seleccionar(codigo: string | null): void {
    this.codigoSeleccionado.set(codigo);
    this._mensaje.set(null);
  }

  async guardarGestion(estado: EstadoSolicitud, observacion: string): Promise<void> {
    const actual = this.seleccionada();
    if (!actual) return;
    const texto = observacion.trim();
    if (estado === actual.estado && !texto) {
      this._mensaje.set('No hay cambios para guardar.');
      return;
    }
    this._guardando.set(true);
    try {
      const actualizada = await firstValueFrom(
        this.api.actualizar(actual.codigo, {
          estado,
          observacion: texto ? { fecha: new Date().toISOString(), autor: this.sesion.nombre(), texto } : undefined,
        }),
      );
      // Actualización inmutable de la colección: los computed se recalculan solos.
      this._lista.set(exito(this.todas().map((s) => (s.codigo === actualizada.codigo ? actualizada : s))));
      this._mensaje.set('Gestión guardada correctamente.');
    } catch (e) {
      this._mensaje.set(mensajeDeError(e));
    } finally {
      this._guardando.set(false);
    }
  }
}
