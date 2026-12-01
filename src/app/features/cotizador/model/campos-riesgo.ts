import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { DatosRiesgo, ItemResumen, RamoId } from '../../../core/models/ramo.model';
import { formatearMoneda } from '../../../shared/formato.pipes';

/**
 * CAPA MODELO (feature Cotizador) — Definición declarativa del formulario de riesgo por ramo.
 * La Vista renderiza cualquier ramo a partir de esta metadata; agregar un ramo nuevo
 * no exige tocar plantillas (principio abierto/cerrado).
 */
export type TipoCampo = 'texto' | 'numero' | 'moneda' | 'select' | 'radio';

export interface Opcion {
  valor: string;
  etiqueta: string;
}

export interface CampoDef {
  nombre: string;
  etiqueta: string;
  tipo: TipoCampo;
  opciones?: Opcion[];
  ayuda?: string;
  placeholder?: string;
  valorInicial: string | number | null;
  validadores: ValidatorFn[];
  mensajes: Record<string, string>;
  /** Divulgación progresiva: el campo solo aparece (y se valida) si se cumple la condición. */
  visibleSi?: (valores: DatosRiesgo) => boolean;
  mayusculas?: boolean;
}

export interface DefinicionFormulario {
  titulo: string;
  campos: CampoDef[];
  validadoresGrupo: ValidatorFn[];
  mensajesGrupo: Record<string, string>;
}

const CIUDADES: Opcion[] = ['Bogotá, D. C.', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena', 'Bucaramanga', 'Pereira', 'Manizales']
  .map((c) => ({ valor: c, etiqueta: c }));

const REQ = { required: 'Este campo es obligatorio.' };

// ---------- Validadores cruzados (reglas de negocio) ----------

/** Contenidos no pueden superar el 50 % del valor de reconstrucción. */
export const contenidosProporcionales: ValidatorFn = (g: AbstractControl): ValidationErrors | null => {
  const v = g.getRawValue() as DatosRiesgo;
  if (v['incluirContenidos'] !== 'si') return null;
  const contenidos = Number(v['valorContenidos'] ?? 0);
  const estructura = Number(v['valorReconstruccion'] ?? 0);
  return contenidos > 0 && estructura > 0 && contenidos > estructura * 0.5 ? { contenidosExcesivos: true } : null;
};

/** El canon no puede superar el 40 % de los ingresos del inquilino. */
export const capacidadDePago: ValidatorFn = (g: AbstractControl): ValidationErrors | null => {
  const v = g.getRawValue() as DatosRiesgo;
  if (v['rol'] !== 'inquilino') return null;
  const canon = Number(v['canonMensual'] ?? 0);
  const ingresos = Number(v['ingresosMensuales'] ?? 0);
  return canon > 0 && ingresos > 0 && canon > ingresos * 0.4 ? { capacidadPago: true } : null;
};

/** Placa de moto: ABC12D. Placa de carro o camioneta: ABC123. */
export const placaSegunTipo: ValidatorFn = (g: AbstractControl): ValidationErrors | null => {
  const v = g.getRawValue() as DatosRiesgo;
  const placa = String(v['placa'] ?? '').toUpperCase();
  if (!placa) return null;
  const patron = v['tipoVehiculo'] === 'moto' ? /^[A-Z]{3}\d{2}[A-Z]$/ : /^[A-Z]{3}\d{3}$/;
  return patron.test(placa) ? null : { placaTipo: true };
};

const modelo = (): CampoDef => ({
  nombre: 'modelo',
  etiqueta: 'Año del modelo',
  tipo: 'numero',
  placeholder: 'Ej. 2021',
  valorInicial: null,
  validadores: [Validators.required, Validators.min(1990), Validators.max(2027)],
  mensajes: { ...REQ, min: 'El modelo debe ser 1990 o posterior.', max: 'El modelo no puede ser mayor a 2027.' },
});

export const FORMULARIOS: Record<RamoId, DefinicionFormulario> = {
  hogar: {
    titulo: 'Datos del inmueble',
    campos: [
      {
        nombre: 'tipoInmueble', etiqueta: 'Tipo de inmueble', tipo: 'select', valorInicial: '',
        opciones: [{ valor: 'apartamento', etiqueta: 'Apartamento en propiedad horizontal' }, { valor: 'casa', etiqueta: 'Casa' }],
        validadores: [Validators.required], mensajes: REQ,
      },
      { nombre: 'ciudad', etiqueta: 'Ciudad o municipio', tipo: 'select', valorInicial: '', opciones: CIUDADES, validadores: [Validators.required], mensajes: REQ },
      {
        nombre: 'valorReconstruccion', etiqueta: 'Valor estimado de reconstrucción (COP)', tipo: 'moneda', valorInicial: null,
        placeholder: 'Ej. 320000000', ayuda: 'Valor físico de la estructura, excluyendo el lote.',
        validadores: [Validators.required, Validators.min(50_000_000), Validators.max(5_000_000_000)],
        mensajes: { ...REQ, min: 'El valor mínimo asegurable es $ 50.000.000.', max: 'Para valores mayores a $ 5.000 millones contacta a un asesor.' },
      },
      {
        nombre: 'incluirContenidos', etiqueta: '¿Incluir cobertura de contenidos y enseres?', tipo: 'radio', valorInicial: 'no',
        opciones: [{ valor: 'si', etiqueta: 'Sí, incluir contenidos' }, { valor: 'no', etiqueta: 'No, solo estructura' }],
        validadores: [Validators.required], mensajes: REQ,
      },
      {
        nombre: 'valorContenidos', etiqueta: 'Valor de los contenidos (COP)', tipo: 'moneda', valorInicial: null,
        placeholder: 'Ej. 40000000', ayuda: 'Muebles, electrodomésticos y equipos dentro de la vivienda.',
        visibleSi: (v) => v['incluirContenidos'] === 'si',
        validadores: [Validators.required, Validators.min(5_000_000)],
        mensajes: { ...REQ, min: 'El valor mínimo de contenidos es $ 5.000.000.' },
      },
    ],
    validadoresGrupo: [contenidosProporcionales],
    mensajesGrupo: { contenidosExcesivos: 'Los contenidos no pueden superar el 50 % del valor de reconstrucción.' },
  },

  arrendamiento: {
    titulo: 'Datos del arrendamiento',
    campos: [
      {
        nombre: 'rol', etiqueta: '¿Cuál es tu rol en el contrato?', tipo: 'radio', valorInicial: '',
        opciones: [{ valor: 'propietario', etiqueta: 'Soy propietario (arrendador)' }, { valor: 'inquilino', etiqueta: 'Soy inquilino (arrendatario)' }],
        validadores: [Validators.required], mensajes: { required: 'Selecciona tu rol para mostrar los campos que te corresponden.' },
      },
      { nombre: 'ciudad', etiqueta: 'Ciudad del inmueble', tipo: 'select', valorInicial: '', opciones: CIUDADES, validadores: [Validators.required], mensajes: REQ },
      {
        nombre: 'canonMensual', etiqueta: 'Canon mensual (COP)', tipo: 'moneda', valorInicial: null, placeholder: 'Ej. 1800000',
        validadores: [Validators.required, Validators.min(500_000), Validators.max(50_000_000)],
        mensajes: { ...REQ, min: 'El canon mínimo es $ 500.000.', max: 'El canon máximo es $ 50.000.000.' },
      },
      {
        nombre: 'tipoInmueble', etiqueta: 'Destino del inmueble', tipo: 'select', valorInicial: '',
        opciones: [{ valor: 'vivienda', etiqueta: 'Vivienda' }, { valor: 'comercial', etiqueta: 'Local u oficina comercial' }],
        visibleSi: (v) => v['rol'] === 'propietario', validadores: [Validators.required], mensajes: REQ,
      },
      {
        nombre: 'ingresosMensuales', etiqueta: 'Ingresos mensuales del inquilino (COP)', tipo: 'moneda', valorInicial: null,
        placeholder: 'Ej. 6000000', ayuda: 'Se usa para el estudio de capacidad de pago (el canon no debe superar el 40 %).',
        visibleSi: (v) => v['rol'] === 'inquilino', validadores: [Validators.required, Validators.min(1)], mensajes: REQ,
      },
    ],
    validadoresGrupo: [capacidadDePago],
    mensajesGrupo: { capacidadPago: 'El canon supera el 40 % de los ingresos declarados: el estudio de crédito no sería aprobado.' },
  },

  autos: {
    titulo: 'Datos del vehículo',
    campos: [
      {
        nombre: 'placa', etiqueta: 'Placa', tipo: 'texto', valorInicial: '', placeholder: 'Ej. ABC123', mayusculas: true,
        validadores: [Validators.required, Validators.pattern(/^[A-Za-z]{3}\d{3}$/)],
        mensajes: { ...REQ, pattern: 'Formato de placa de carro: tres letras y tres números (ABC123).' },
      },
      {
        nombre: 'marca', etiqueta: 'Marca', tipo: 'select', valorInicial: '', validadores: [Validators.required], mensajes: REQ,
        opciones: ['Chevrolet', 'Renault', 'Mazda', 'Kia', 'Toyota', 'Nissan', 'Volkswagen', 'Hyundai'].map((m) => ({ valor: m, etiqueta: m })),
      },
      modelo(),
      {
        nombre: 'valorComercial', etiqueta: 'Valor comercial (COP)', tipo: 'moneda', valorInicial: null, placeholder: 'Ej. 72000000',
        ayuda: 'Valor de referencia según la guía de valores del mercado.',
        validadores: [Validators.required, Validators.min(15_000_000), Validators.max(800_000_000)],
        mensajes: { ...REQ, min: 'El valor mínimo es $ 15.000.000.', max: 'El valor máximo es $ 800.000.000.' },
      },
      {
        nombre: 'uso', etiqueta: 'Uso del vehículo', tipo: 'radio', valorInicial: 'particular', validadores: [Validators.required], mensajes: REQ,
        opciones: [{ valor: 'particular', etiqueta: 'Particular' }, { valor: 'publico', etiqueta: 'Público / plataformas' }],
      },
    ],
    validadoresGrupo: [],
    mensajesGrupo: {},
  },

  soat: {
    titulo: 'Datos del vehículo para SOAT',
    campos: [
      {
        nombre: 'tipoVehiculo', etiqueta: 'Tipo de vehículo', tipo: 'select', valorInicial: '', validadores: [Validators.required], mensajes: REQ,
        opciones: [{ valor: 'moto', etiqueta: 'Motocicleta' }, { valor: 'automovil', etiqueta: 'Automóvil familiar' }, { valor: 'camioneta', etiqueta: 'Camioneta o campero' }],
      },
      {
        nombre: 'placa', etiqueta: 'Placa', tipo: 'texto', valorInicial: '', placeholder: 'ABC123 o ABC12D (moto)', mayusculas: true,
        validadores: [Validators.required], mensajes: REQ,
      },
      {
        nombre: 'cilindraje', etiqueta: 'Cilindraje (c. c.)', tipo: 'numero', valorInicial: null, placeholder: 'Ej. 125',
        validadores: [Validators.required, Validators.min(50), Validators.max(8000)],
        mensajes: { ...REQ, min: 'El cilindraje mínimo es 50 c. c.', max: 'El cilindraje máximo es 8.000 c. c.' },
      },
      modelo(),
    ],
    validadoresGrupo: [placaSegunTipo],
    mensajesGrupo: { placaTipo: 'La placa no coincide con el tipo de vehículo (moto: ABC12D; carro: ABC123).' },
  },
};

/** Convierte los datos capturados en un resumen legible (etiqueta + valor formateado). */
export function construirResumen(ramo: RamoId, datos: DatosRiesgo): ItemResumen[] {
  return FORMULARIOS[ramo].campos
    .filter((c) => (c.visibleSi ? c.visibleSi(datos) : true))
    .filter((c) => datos[c.nombre] !== null && datos[c.nombre] !== '' && datos[c.nombre] !== undefined)
    .map((c) => {
      const valor = datos[c.nombre]!;
      const texto =
        c.tipo === 'moneda'
          ? formatearMoneda(Number(valor))
          : (c.opciones?.find((o) => o.valor === valor)?.etiqueta ?? String(valor));
      return { etiqueta: c.etiqueta, valor: texto };
    });
}
