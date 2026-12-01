import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, mergeMap, of, throwError, timer } from 'rxjs';
import { BaseDatosSimulada } from './base-datos-simulada';
import { ConfigStore } from '../state/config.store';
import { generarOfertas } from '../domain/tarificador';
import { CambioSolicitud, NuevaSolicitud } from '../models/solicitud.model';
import { DatosRiesgo, RamoId } from '../models/ramo.model';

/**
 * BACKEND SIMULADO (BFF /api/v1) implementado como interceptor HTTP.
 * Los servicios del Modelo usan HttpClient "de verdad"; este interceptor responde
 * en lugar del servidor. Para conectar el backend real basta con quitarlo de app.config.ts,
 * sin tocar ViewModels ni Vistas (bajo acoplamiento).
 */
export const apiSimuladaInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/v1/')) return next(req);

  const db = inject(BaseDatosSimulada);
  const config = inject(ConfigStore);
  const latencia = config.latenciaMs();

  const responder = <T>(body: T, status = 200): Observable<HttpResponse<T>> =>
    timer(latencia).pipe(mergeMap(() => of(new HttpResponse({ status, body, url: req.url }))));

  const fallar = (status: number, mensaje: string): Observable<never> =>
    timer(latencia).pipe(
      mergeMap(() =>
        throwError(() => new HttpErrorResponse({ status, statusText: mensaje, url: req.url, error: { mensaje } })),
      ),
    );

  const ruta = req.url.replace('/api/v1', '').split('?')[0];

  // POST /cotizaciones -> consulta a las aseguradoras aliadas
  if (req.method === 'POST' && ruta === '/cotizaciones') {
    if (config.simularFalla()) {
      return fallar(503, 'Las aseguradoras aliadas no respondieron a tiempo.');
    }
    const activas = config.aseguradorasActivas();
    if (activas.length === 0) return fallar(422, 'No hay aseguradoras habilitadas para cotizar.');
    const { ramo, datos } = req.body as { ramo: RamoId; datos: DatosRiesgo };
    return responder(generarOfertas(ramo, datos, activas));
  }

  // GET /solicitudes -> bandeja del asesor
  if (req.method === 'GET' && ruta === '/solicitudes') {
    return responder(db.listar());
  }

  // GET /solicitudes/:codigo?correo= -> consulta pública del cliente
  const coincidencia = ruta.match(/^\/solicitudes\/([\w-]+)$/);
  if (coincidencia && req.method === 'GET') {
    const solicitud = db.buscar(coincidencia[1]);
    const correo = (req.params.get('correo') ?? '').trim().toLowerCase();
    if (!solicitud || solicitud.contacto.correo.toLowerCase() !== correo) {
      return fallar(404, 'No encontramos una solicitud con ese código y correo.');
    }
    return responder(solicitud);
  }

  // POST /solicitudes -> radicación
  if (req.method === 'POST' && ruta === '/solicitudes') {
    return responder(db.crear(req.body as NuevaSolicitud), 201);
  }

  // PATCH /solicitudes/:codigo -> cambio de estado u observación del asesor
  if (coincidencia && req.method === 'PATCH') {
    const actualizada = db.actualizar(coincidencia[1], req.body as CambioSolicitud);
    return actualizada ? responder(actualizada) : fallar(404, 'Solicitud no encontrada.');
  }

  return fallar(404, `Ruta no implementada: ${req.method} ${req.url}`);
};

export function mensajeDeError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    return (error.error as { mensaje?: string } | null)?.mensaje ?? `Error ${error.status}`;
  }
  return 'Ocurrió un error inesperado. Intenta de nuevo.';
}
