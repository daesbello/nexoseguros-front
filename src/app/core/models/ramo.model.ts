/**
 * CAPA MODELO — Entidades de dominio del catálogo de ramos.
 * No dependen de Angular: son tipos puros reutilizables y fáciles de probar.
 */
export type RamoId = 'hogar' | 'arrendamiento' | 'autos' | 'soat';

export interface Ramo {
  id: RamoId;
  nombre: string;
  descripcion: string;
  icono: string;
}

/** Valores capturados en el paso "Captura de riesgo"; cambian según el ramo. */
export type DatosRiesgo = Record<string, string | number | null>;

export interface ItemResumen {
  etiqueta: string;
  valor: string;
}

export const RAMOS: readonly Ramo[] = [
  {
    id: 'hogar',
    nombre: 'Hogar',
    descripcion: 'Protege la estructura de tu vivienda y, si quieres, tus contenidos.',
    icono: '🏠',
  },
  {
    id: 'arrendamiento',
    nombre: 'Arrendamiento',
    descripcion: 'Respaldo del canon para propietarios e inquilinos.',
    icono: '🔑',
  },
  {
    id: 'autos',
    nombre: 'Autos',
    descripcion: 'Compara deducibles y coberturas para tu vehículo.',
    icono: '🚗',
  },
  {
    id: 'soat',
    nombre: 'SOAT',
    descripcion: 'Seguro obligatorio con tarifa regulada y expedición rápida.',
    icono: '🛡️',
  },
];

export function esRamoValido(valor: string | null | undefined): valor is RamoId {
  return RAMOS.some((r) => r.id === valor);
}

export function obtenerRamo(id: RamoId): Ramo {
  return RAMOS.find((r) => r.id === id)!;
}
