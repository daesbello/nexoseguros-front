import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CambioSolicitud, NuevaSolicitud, Solicitud } from '../models/solicitud.model';

/** CAPA MODELO — Acceso a datos de solicitudes (contrato con el BFF /api/v1). */
@Injectable({ providedIn: 'root' })
export class SolicitudesApi {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/v1/solicitudes';

  listar(): Observable<Solicitud[]> {
    return this.http.get<Solicitud[]>(this.base);
  }

  consultar(codigo: string, correo: string): Observable<Solicitud> {
    const params = new HttpParams().set('correo', correo);
    return this.http.get<Solicitud>(`${this.base}/${encodeURIComponent(codigo.trim().toUpperCase())}`, { params });
  }

  radicar(nueva: NuevaSolicitud): Observable<Solicitud> {
    return this.http.post<Solicitud>(this.base, nueva);
  }

  actualizar(codigo: string, cambio: CambioSolicitud): Observable<Solicitud> {
    return this.http.patch<Solicitud>(`${this.base}/${codigo}`, cambio);
  }
}
