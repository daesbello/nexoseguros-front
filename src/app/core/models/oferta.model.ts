/** CAPA MODELO — Aseguradoras aliadas (ficticias) y ofertas de cotización. */
export interface Aseguradora {
  id: string;
  nombre: string;
  /** Multiplicador sobre la prima base (perfil comercial de la aseguradora). */
  factor: number;
  /** Porcentaje de deducible que aplica en Hogar y Autos. */
  deduciblePct: number;
  /** Servicio adicional que diferencia la oferta. */
  beneficio: string;
}

export interface Oferta {
  id: string;
  aseguradoraId: string;
  aseguradora: string;
  primaAnual: number;
  primaMensual: number;
  deducible: string;
  coberturas: string[];
  exclusiones: string[];
  recomendada: boolean;
}

/** Aseguradoras ficticias usadas por la API simulada. */
export const ASEGURADORAS: readonly Aseguradora[] = [
  { id: 'ceiba', nombre: 'Aseguradora Ceiba', factor: 1.0, deduciblePct: 10, beneficio: 'Asistencia 24/7 en sitio' },
  { id: 'frailejon', nombre: 'Aseguradora Frailejón', factor: 0.93, deduciblePct: 15, beneficio: 'Descuento por pago anual' },
  { id: 'guadua', nombre: 'Aseguradora Guadua', factor: 1.08, deduciblePct: 5, beneficio: 'Deducible reducido' },
  { id: 'orquidea', nombre: 'Aseguradora Orquídea', factor: 0.97, deduciblePct: 10, beneficio: 'Atención por videollamada' },
];
