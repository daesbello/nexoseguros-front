import { Injectable } from '@angular/core';
import { CambioSolicitud, NuevaSolicitud, Solicitud } from '../models/solicitud.model';
import { generarOfertas } from '../domain/tarificador';
import { ASEGURADORAS } from '../models/oferta.model';

const CLAVE = 'nx.db.solicitudes';

/**
 * Persistencia del backend simulado (localStorage). Solo la usa el interceptor
 * `apiSimuladaInterceptor`: los ViewModels nunca la conocen, hablan HTTP.
 */
@Injectable({ providedIn: 'root' })
export class BaseDatosSimulada {
  listar(): Solicitud[] {
    const raw = localStorage.getItem(CLAVE);
    if (!raw) {
      const semilla = crearSemilla();
      this.guardar(semilla);
      return semilla;
    }
    return JSON.parse(raw) as Solicitud[];
  }

  buscar(codigo: string): Solicitud | undefined {
    return this.listar().find((s) => s.codigo === codigo.trim().toUpperCase());
  }

  crear(nueva: NuevaSolicitud): Solicitud {
    const todas = this.listar();
    const solicitud: Solicitud = {
      ...nueva,
      codigo: generarCodigo(todas),
      fecha: new Date().toISOString(),
      estado: 'radicada',
      observaciones: [
        { fecha: new Date().toISOString(), autor: 'Sistema', texto: 'Solicitud radicada desde el portal web.' },
      ],
    };
    this.guardar([solicitud, ...todas]);
    return solicitud;
  }

  actualizar(codigo: string, cambio: CambioSolicitud): Solicitud | undefined {
    let resultado: Solicitud | undefined;
    const todas = this.listar().map((s) => {
      if (s.codigo !== codigo) return s;
      resultado = {
        ...s,
        estado: cambio.estado ?? s.estado,
        observaciones: cambio.observacion ? [...s.observaciones, cambio.observacion] : s.observaciones,
      };
      return resultado;
    });
    this.guardar(todas);
    return resultado;
  }

  reiniciar(): void {
    localStorage.removeItem(CLAVE);
  }

  private guardar(lista: Solicitud[]): void {
    localStorage.setItem(CLAVE, JSON.stringify(lista));
  }
}

function generarCodigo(existentes: Solicitud[]): string {
  let codigo: string;
  do {
    codigo = `NX-2026-${Math.floor(10000 + Math.random() * 90000)}`;
  } while (existentes.some((s) => s.codigo === codigo));
  return codigo;
}

/** Datos de ejemplo (ficticios) para que la bandeja del asesor no inicie vacía. */
function crearSemilla(): Solicitud[] {
  const hace = (dias: number) => new Date(Date.now() - dias * 86_400_000).toISOString();
  const ofertaHogar = generarOfertas('hogar', { tipoInmueble: 'apartamento', valorReconstruccion: 280_000_000, incluirContenidos: 'no' }, ASEGURADORAS)[0];
  const ofertaAutos = generarOfertas('autos', { modelo: 2021, valorComercial: 72_000_000, uso: 'particular' }, ASEGURADORAS)[1];
  const ofertaSoat = generarOfertas('soat', { tipoVehiculo: 'moto', cilindraje: 125 }, ASEGURADORAS)[0];
  const ofertaArr = generarOfertas('arrendamiento', { canonMensual: 1_800_000, tipoInmueble: 'vivienda' }, ASEGURADORAS)[0];
  return [
    {
      codigo: 'NX-2026-10458', ramo: 'autos', fecha: hace(1), estado: 'en_revision', oferta: ofertaAutos,
      resumenRiesgo: [{ etiqueta: 'Placa', valor: 'JKM482' }, { etiqueta: 'Marca', valor: 'Mazda' }, { etiqueta: 'Modelo', valor: '2021' }],
      contacto: { nombre: 'Laura Gómez (ejemplo)', correo: 'laura@ejemplo.com', telefono: '3000000001' },
      observaciones: [
        { fecha: hace(1), autor: 'Sistema', texto: 'Solicitud radicada desde el portal web.' },
        { fecha: hace(0.5), autor: 'Asesor Demo', texto: 'Se solicitó inspección virtual del vehículo.' },
      ],
    },
    {
      codigo: 'NX-2026-20931', ramo: 'hogar', fecha: hace(3), estado: 'pendiente_documentos', oferta: ofertaHogar,
      resumenRiesgo: [{ etiqueta: 'Tipo de inmueble', valor: 'Apartamento' }, { etiqueta: 'Ciudad', valor: 'Medellín' }],
      contacto: { nombre: 'Carlos Rincón (ejemplo)', correo: 'carlos@ejemplo.com', telefono: '3000000002' },
      observaciones: [
        { fecha: hace(3), autor: 'Sistema', texto: 'Solicitud radicada desde el portal web.' },
        { fecha: hace(2), autor: 'Asesor Demo', texto: 'Falta certificado de tradición y libertad.' },
      ],
    },
    {
      codigo: 'NX-2026-31207', ramo: 'soat', fecha: hace(0.2), estado: 'radicada', oferta: ofertaSoat,
      resumenRiesgo: [{ etiqueta: 'Placa', valor: 'ABC12D' }, { etiqueta: 'Tipo de vehículo', valor: 'Motocicleta' }],
      contacto: { nombre: 'Andrea Torres (ejemplo)', correo: 'andrea@ejemplo.com', telefono: '3000000003' },
      observaciones: [{ fecha: hace(0.2), autor: 'Sistema', texto: 'Solicitud radicada desde el portal web.' }],
    },
    {
      codigo: 'NX-2026-44876', ramo: 'arrendamiento', fecha: hace(8), estado: 'emitida', oferta: ofertaArr,
      resumenRiesgo: [{ etiqueta: 'Rol', valor: 'Propietario' }, { etiqueta: 'Ciudad', valor: 'Bogotá, D. C.' }],
      contacto: { nombre: 'Jorge Pardo (ejemplo)', correo: 'jorge@ejemplo.com', telefono: '3000000004' },
      observaciones: [
        { fecha: hace(8), autor: 'Sistema', texto: 'Solicitud radicada desde el portal web.' },
        { fecha: hace(6), autor: 'Asesor Demo', texto: 'Póliza emitida por la aseguradora.' },
      ],
    },
  ];
}
