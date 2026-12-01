import { ItemResumen, RamoId } from './ramo.model';
import { Oferta } from './oferta.model';

/** CAPA MODELO — Solicitud radicada y su ciclo de vida. */
export type EstadoSolicitud =
  | 'radicada'
  | 'en_revision'
  | 'pendiente_documentos'
  | 'emitida'
  | 'cerrada';

export const ESTADOS_SOLICITUD: readonly EstadoSolicitud[] = [
  'radicada',
  'en_revision',
  'pendiente_documentos',
  'emitida',
  'cerrada',
];

export const ETIQUETA_ESTADO: Record<EstadoSolicitud, string> = {
  radicada: 'Radicada',
  en_revision: 'En revisión',
  pendiente_documentos: 'Pendiente de documentos',
  emitida: 'Póliza emitida',
  cerrada: 'Cerrada',
};

export interface Contacto {
  nombre: string;
  correo: string;
  telefono: string;
}

export interface Observacion {
  fecha: string;
  autor: string;
  texto: string;
}

export interface Solicitud {
  codigo: string;
  ramo: RamoId;
  fecha: string;
  estado: EstadoSolicitud;
  oferta: Oferta;
  resumenRiesgo: ItemResumen[];
  contacto: Contacto;
  observaciones: Observacion[];
}

export interface NuevaSolicitud {
  ramo: RamoId;
  oferta: Oferta;
  resumenRiesgo: ItemResumen[];
  contacto: Contacto;
}

export interface CambioSolicitud {
  estado?: EstadoSolicitud;
  observacion?: Observacion;
}
