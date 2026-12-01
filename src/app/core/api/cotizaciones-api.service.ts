import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Oferta } from '../models/oferta.model';
import { DatosRiesgo, RamoId } from '../models/ramo.model';

/** CAPA MODELO — Acceso a datos de cotización (contrato con el BFF /api/v1). */
@Injectable({ providedIn: 'root' })
export class CotizacionesApi {
  private readonly http = inject(HttpClient);

  cotizar(ramo: RamoId, datos: DatosRiesgo): Observable<Oferta[]> {
    return this.http.post<Oferta[]>('/api/v1/cotizaciones', { ramo, datos });
  }
}
