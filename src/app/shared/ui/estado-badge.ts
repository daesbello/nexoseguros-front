import { Component, computed, input } from '@angular/core';
import { ETIQUETA_ESTADO, EstadoSolicitud } from '../../core/models/solicitud.model';

const ICONO: Record<EstadoSolicitud, string> = {
  radicada: '●',
  en_revision: '◐',
  pendiente_documentos: '!',
  emitida: '✓',
  cerrada: '■',
};

/** VISTA (presentacional) — El estado nunca se comunica solo con color (WCAG 1.4.1): icono + texto. */
@Component({
  selector: 'nx-estado-badge',
  template: `<span class="badge badge--{{ estado() }}"><span aria-hidden="true">{{ icono() }}</span> {{ etiqueta() }}</span>`,
})
export class EstadoBadge {
  readonly estado = input.required<EstadoSolicitud>();
  protected readonly etiqueta = computed(() => ETIQUETA_ESTADO[this.estado()]);
  protected readonly icono = computed(() => ICONO[this.estado()]);
}
