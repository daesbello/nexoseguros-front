import { Aseguradora, Oferta } from '../models/oferta.model';
import { DatosRiesgo, RamoId } from '../models/ramo.model';

/**
 * CAPA MODELO — Reglas de tarificación orientativa.
 * Son funciones puras (sin Angular, sin efectos): mismas entradas => mismas salidas.
 * Por eso se prueban con pruebas unitarias simples y pueden moverse al backend sin cambios.
 * Las tarifas son FICTICIAS y solo tienen fines académicos.
 */
const ANIO_ACTUAL = 2026;

const num = (d: DatosRiesgo, k: string): number => Number(d[k] ?? 0);
const txt = (d: DatosRiesgo, k: string): string => String(d[k] ?? '');

export function tarifaSoat(tipo: string, cilindraje: number): number {
  if (tipo === 'moto') {
    if (cilindraje < 100) return 260_000;
    if (cilindraje <= 200) return 350_000;
    return 790_000;
  }
  if (tipo === 'camioneta') return cilindraje < 2500 ? 680_000 : 820_000;
  if (cilindraje < 1500) return 470_000;
  if (cilindraje <= 2500) return 570_000;
  return 670_000;
}

export function calcularPrimaBase(ramo: RamoId, d: DatosRiesgo): number {
  switch (ramo) {
    case 'hogar': {
      const factorTipo = txt(d, 'tipoInmueble') === 'casa' ? 1.15 : 1;
      const contenidos = txt(d, 'incluirContenidos') === 'si' ? num(d, 'valorContenidos') * 0.004 : 0;
      return num(d, 'valorReconstruccion') * 0.0016 * factorTipo + contenidos;
    }
    case 'arrendamiento': {
      const factorComercial = txt(d, 'tipoInmueble') === 'comercial' ? 1.25 : 1;
      return num(d, 'canonMensual') * 12 * 0.022 * factorComercial;
    }
    case 'autos': {
      const antiguedad = ANIO_ACTUAL - num(d, 'modelo');
      const factorEdad = antiguedad > 10 ? 1.2 : antiguedad > 5 ? 1.08 : 1;
      const factorUso = txt(d, 'uso') === 'publico' ? 1.35 : 1;
      return num(d, 'valorComercial') * 0.038 * factorEdad * factorUso;
    }
    case 'soat':
      return tarifaSoat(txt(d, 'tipoVehiculo'), num(d, 'cilindraje'));
  }
}

const COBERTURAS: Record<RamoId, string[]> = {
  hogar: ['Incendio y anexos', 'Terremoto y eventos de la naturaleza', 'Daños por agua', 'Responsabilidad civil familiar'],
  arrendamiento: ['Canon de arrendamiento impagado', 'Cuotas de administración', 'Servicios públicos en mora'],
  autos: ['Pérdida total y parcial por daños', 'Pérdida por hurto', 'Responsabilidad civil extracontractual', 'Grúa y conductor elegido'],
  soat: ['Gastos médicos y quirúrgicos', 'Incapacidad permanente', 'Muerte y gastos funerarios', 'Transporte de víctimas'],
};

const EXCLUSIONES: Record<RamoId, string[]> = {
  hogar: ['Deterioro por uso o falta de mantenimiento', 'Daños intencionales del asegurado'],
  arrendamiento: ['Contratos sin estudio de crédito aprobado', 'Daños físicos al inmueble (salvo anexo)'],
  autos: ['Conducción en estado de embriaguez', 'Uso distinto al declarado'],
  soat: ['Daños materiales a vehículos o bienes', 'Eventos fuera del territorio nacional'],
};

function textoDeducible(ramo: RamoId, a: Aseguradora): string {
  if (ramo === 'soat') return 'Sin deducible';
  if (ramo === 'arrendamiento') return 'No aplica';
  return `${a.deduciblePct}% de la pérdida (mín. 1 SMMLV)`;
}

/**
 * Genera una oferta por aseguradora habilitada, ordenadas de menor a mayor prima.
 * En SOAT la tarifa es regulada: todas cobran igual y solo cambia el beneficio.
 */
export function generarOfertas(
  ramo: RamoId,
  datos: DatosRiesgo,
  aseguradoras: readonly Aseguradora[],
): Oferta[] {
  const base = calcularPrimaBase(ramo, datos);
  const ofertas = aseguradoras.map((a): Oferta => {
    const primaAnual = Math.round(ramo === 'soat' ? base : base * a.factor);
    return {
      id: `${ramo}-${a.id}`,
      aseguradoraId: a.id,
      aseguradora: a.nombre,
      primaAnual,
      primaMensual: Math.round(primaAnual / 12),
      deducible: textoDeducible(ramo, a),
      coberturas: [...COBERTURAS[ramo], a.beneficio],
      exclusiones: EXCLUSIONES[ramo],
      recomendada: false,
    };
  });
  ofertas.sort((x, y) => x.primaAnual - y.primaAnual);
  if (ofertas.length > 0) ofertas[0].recomendada = true;
  return ofertas;
}
